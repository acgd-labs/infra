using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Net.Http;
using System.Reflection;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using NinjaTrader.Cbi;
using NinjaTrader.Core;
using NinjaTrader.Gui;
using NinjaTrader.NinjaScript;

namespace NinjaTrader.NinjaScript.AddOns
{
    /// <summary>
    /// TraderSnapshotAddOn
    ///
    /// Secure, read-only NinjaScript AddOn for NinjaTrader 8.
    /// Exports connected non-Sim101 account P&L, connection state, and actual positions
    /// to journal-ingest.gencdogus.net over outbound HTTPS.
    ///
    /// SAFETY GUARANTEE:
    /// This AddOn is strictly read-only. It NEVER calls order creation, modification,
    /// cancellation, flattening, strategy control, or position-changing methods.
    /// </summary>
    public class TraderSnapshotAddOn : AddOnBase
    {
        // Configuration fields
        public class AddOnConfig
        {
            public string IngestUrl = "https://journal-ingest.gencdogus.net/api/ingest";
            public int HeartbeatIntervalSeconds = 5;
            public bool Enabled = false;
        }

        private AddOnConfig _config = new AddOnConfig();
        private string _ingestSecret = null;
        private string _curlConfigPath = null;
        private Timer _heartbeatTimer = null;
        private long _sequenceNumber = 0;
        private readonly object _sendLock = new object();
        private bool _isSending = false;

        protected override void OnStateChange()
        {
            if (State == State.SetDefaults)
            {
                Name = "TraderSnapshotAddOn";
                Description = "Secure read-only exporter of account P&L and positions for journal.gencdogus.net";
            }
            else if (State == State.Configure)
            {
                LoadConfiguration();
            }
            else if (State == State.Active)
            {
                if (!_config.Enabled)
                {
                    LogMessage("TraderSnapshotAddOn is disabled in configuration.");
                    return;
                }

                _ingestSecret = LoadIngestSecret();
                if (string.IsNullOrEmpty(_ingestSecret) || _ingestSecret.Length < 32)
                {
                    LogMessage("Export disabled: no protected ingestion secret is installed for this Windows user.");
                    return;
                }

                // Write protected curl config in local AppData to avoid command-line secret leaks and bypass legacy .NET Schannel TLS challenge
                string cfgDir = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "TraderSnapshot");
                if (!Directory.Exists(cfgDir)) Directory.CreateDirectory(cfgDir);
                _curlConfigPath = Path.Combine(cfgDir, "curl_ingest.cfg");
                string cfgContent = string.Format(CultureInfo.InvariantCulture,
                    "url = \"{0}\"\nheader = \"Content-Type: application/json\"\nheader = \"User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36\"\nheader = \"X-Journal-Ingest-Secret: {1}\"\ndata-binary = \"@-\"\n",
                    _config.IngestUrl, _ingestSecret);
                File.WriteAllText(_curlConfigPath, cfgContent, new UTF8Encoding(false));

                // Unix milliseconds remain within JavaScript's exact integer range and
                // start above the prior run's sequence after a normal restart.
                _sequenceNumber = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();

                TriggerSnapshotAsync();

                // Periodic heartbeat snapshot
                int intervalMs = Math.Max(2, _config.HeartbeatIntervalSeconds) * 1000;
                _heartbeatTimer = new Timer(OnHeartbeat, null, intervalMs, intervalMs);

                LogMessage(string.Format("TraderSnapshotAddOn activated for connected accounts other than Sim101 (Interval: {0}s)", _config.HeartbeatIntervalSeconds));
            }
            else if (State == State.Terminated)
            {
                if (_heartbeatTimer != null)
                {
                    _heartbeatTimer.Dispose();
                    _heartbeatTimer = null;
                }

                if (!string.IsNullOrEmpty(_curlConfigPath) && File.Exists(_curlConfigPath))
                {
                    try { File.Delete(_curlConfigPath); } catch {}
                    _curlConfigPath = null;
                }
                _ingestSecret = null;

                LogMessage("TraderSnapshotAddOn terminated.");
            }
        }

        private void LoadConfiguration()
        {
            try
            {
                string configPath = Path.Combine(Globals.UserDataDir, "TraderSnapshotConfig.json");
                if (File.Exists(configPath))
                {
                    string json = File.ReadAllText(configPath);
                    _config = ParseSimpleConfig(json);
                    LogMessage("Loaded configuration from: " + configPath);
                }
                else
                {
                    LogMessage("Config file not found at " + configPath + ". Export remains disabled.");
                }
            }
            catch (Exception ex)
            {
                _config.Enabled = false;
                LogMessage("Failed to load config file: " + ex.Message + ". Export remains disabled.");
            }
        }

        private static string LoadIngestSecret()
        {
            try
            {
                string path = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                    "TraderSnapshot", "ingest-secret.bin");
                if (!File.Exists(path)) return null;
                byte[] protectedBytes = File.ReadAllBytes(path);

                Assembly secAssm = Assembly.Load("System.Security, Version=4.0.0.0, Culture=neutral, PublicKeyToken=b03f5f7f11d50a3a");
                Type protDataType = secAssm != null ? secAssm.GetType("System.Security.Cryptography.ProtectedData") : null;
                Type scopeType = secAssm != null ? secAssm.GetType("System.Security.Cryptography.DataProtectionScope") : null;
                if (protDataType == null || scopeType == null) return null;

                object currentUserScope = Enum.Parse(scopeType, "CurrentUser");
                MethodInfo unprotectMethod = protDataType.GetMethod("Unprotect", new Type[] { typeof(byte[]), typeof(byte[]), scopeType });
                if (unprotectMethod == null) return null;

                byte[] plainBytes = (byte[])unprotectMethod.Invoke(null, new object[] { protectedBytes, null, currentUserScope });
                if (plainBytes == null) return null;

                try { return Encoding.UTF8.GetString(plainBytes); }
                finally { Array.Clear(plainBytes, 0, plainBytes.Length); }
            }
            catch { return null; }
        }

        private void OnHeartbeat(object state)
        {
            TriggerSnapshotAsync();
        }

        private static bool IsConnectedEligibleAccount(Account account)
        {
            if (account == null || string.IsNullOrEmpty(account.Name)) return false;
            if (account.Name.StartsWith("Sim", StringComparison.OrdinalIgnoreCase)) return false;
            if (string.Equals(account.Name, "Backtest", StringComparison.OrdinalIgnoreCase)) return false;
            if (account.Name.StartsWith("Playback", StringComparison.OrdinalIgnoreCase)) return false;
            try
            {
                if (account.ConnectionStatus == ConnectionStatus.Connected) return true;
                return account.Connection != null &&
                    string.Equals(account.Connection.Status.ToString(), "Connected", StringComparison.OrdinalIgnoreCase);
            }
            catch { return false; }
        }

        private List<Account> GetConnectedAccounts()
        {
            lock (Account.All)
            {
                return Account.All.Where(IsConnectedEligibleAccount).Take(100).ToList();
            }
        }

        private void TriggerSnapshotAsync()
        {
            lock (_sendLock)
            {
                if (_isSending || string.IsNullOrEmpty(_curlConfigPath)) return;
                _isSending = true;
            }

            Task.Run(new Action(delegate
            {
                try
                {
                    List<Account> accounts = GetConnectedAccounts();
                    Parallel.ForEach(accounts, new ParallelOptions { MaxDegreeOfParallelism = 4 }, delegate (Account account)
                    {
                        try
                        {
                            string payload = BuildSnapshotPayload(account);
                            if (!string.IsNullOrEmpty(payload)) SendSnapshot(payload);
                        }
                        catch (Exception ex)
                        {
                            LogMessage("Snapshot error for account " + account.Name + ": " + ex.Message);
                        }
                    });
                }
                catch (Exception ex)
                {
                    LogMessage("Account scan error: " + ex.Message);
                }
                finally
                {
                    lock (_sendLock) { _isSending = false; }
                }
            }));
        }

        /// <summary>
        /// Reads current account state and builds complete JSON payload.
        /// STRICTLY READ-ONLY.
        /// </summary>
        public string BuildSnapshotPayload(Account account)
        {
            if (!IsConnectedEligibleAccount(account)) return null;

            long seq = Interlocked.Increment(ref _sequenceNumber);
            string isoNow = DateTime.UtcNow.ToString("o", CultureInfo.InvariantCulture);

            string connState = "Unknown";
            if (account.Connection != null)
            {
                connState = account.Connection.Status.ToString();
            }

            string denomination = account.Denomination.ToString();

            // Positions extraction: only active open positions
            List<string> posJsonList = new List<string>();
            lock (account.Positions)
            {
                foreach (Position pos in account.Positions)
                {
                    if (pos == null || pos.MarketPosition == MarketPosition.Flat || pos.Quantity <= 0)
                    {
                        continue;
                    }

                    string instrument = pos.Instrument != null ? (pos.Instrument.FullName ?? string.Empty) : string.Empty;
                    string direction = pos.MarketPosition.ToString();
                    int qty = pos.Quantity;
                    double avgPrice = pos.AveragePrice;

                    double? posUnrealized = null;
                    try
                    {
                        double u = pos.GetUnrealizedProfitLoss(PerformanceUnit.Currency);
                        if (!double.IsNaN(u) && !double.IsInfinity(u))
                        {
                            posUnrealized = u;
                        }
                    }
                    catch
                    {
                        posUnrealized = null;
                    }

                    string posJson = string.Format(CultureInfo.InvariantCulture,
                        "{{\"instrument\":\"{0}\",\"marketPosition\":\"{1}\",\"quantity\":{2},\"averagePrice\":{3:F4},\"unrealizedPnL\":{4}}}",
                        EscapeJson(instrument),
                        direction,
                        qty,
                        avgPrice,
                        FormatNullableDouble(posUnrealized));

                    posJsonList.Add(posJson);
                }
            }

            // P&L extraction: return valid number or null if unavailable/NaN
            double? unrealized = GetSafeAccountValue(account, AccountItem.UnrealizedProfitLoss);
            double? realized = GetSafeAccountValue(account, AccountItem.RealizedProfitLoss);

            // Mathematical consistency guarantee:
            // When an account has zero open positions, it is Flat by definition.
            // Unrealized P&L MUST be 0.00.
            if (posJsonList.Count == 0)
            {
                unrealized = 0.0;
            }

            double? total = null;
            if (realized.HasValue && unrealized.HasValue)
            {
                total = realized.Value + unrealized.Value;
            }
            else if (realized.HasValue)
            {
                total = realized.Value;
            }

            string positionsArrayJson = "[" + string.Join(",", posJsonList.ToArray()) + "]";

            string pnlJson = string.Format(CultureInfo.InvariantCulture,
                "{{\"realized\":{0},\"unrealized\":{1},\"total\":{2}}}",
                FormatNullableDouble(realized),
                FormatNullableDouble(unrealized),
                FormatNullableDouble(total));

            // 1. Collect all executions: 35-day historical from SQLite + current in-memory
            List<Execution> allExecsList = new List<Execution>();
            HashSet<string> seenExecKeys = new HashSet<string>();

            try
            {
                DateTime minTime = DateTime.SpecifyKind(DateTime.Now.AddDays(-35), DateTimeKind.Unspecified);
                DateTime maxTime = DateTime.SpecifyKind(DateTime.Now.AddDays(1), DateTimeKind.Unspecified);
                var dbExecs = Execution.DbGet(account, minTime, maxTime);
                if (dbExecs != null)
                {
                    foreach (Execution e in dbExecs)
                    {
                        if (e != null)
                        {
                            string key = !string.IsNullOrEmpty(e.ExecutionId) ? e.ExecutionId : (e.Time.Ticks.ToString() + "_" + e.Price.ToString("F4"));
                            if (seenExecKeys.Add(key))
                            {
                                allExecsList.Add(e);
                            }
                        }
                    }
                }
            }
            catch (Exception dbEx)
            {
                LogMessage("Historical DbGet notice: " + dbEx.Message);
            }

            try
            {
                lock (account.Executions)
                {
                    foreach (Execution e in account.Executions)
                    {
                        if (e != null)
                        {
                            string key = !string.IsNullOrEmpty(e.ExecutionId) ? e.ExecutionId : (e.Time.Ticks.ToString() + "_" + e.Price.ToString("F4"));
                            if (seenExecKeys.Add(key))
                            {
                                allExecsList.Add(e);
                            }
                        }
                    }
                }
            }
            catch { }

            // Executions (recent 50 fills)
            List<string> execJsonList = new List<string>();
            try
            {
                var recentExecs = allExecsList.OrderByDescending(e => e.Time).Take(50);
                foreach (Execution exec in recentExecs)
                {
                    if (exec == null || exec.Instrument == null) continue;
                    string act = "Unknown";
                    if (exec.Order != null) act = exec.Order.OrderAction.ToString();
                    else if (exec.MarketPosition == MarketPosition.Long) act = "Buy";
                    else if (exec.MarketPosition == MarketPosition.Short) act = "Sell";

                    string eJson = string.Format(CultureInfo.InvariantCulture,
                        "{{\"id\":\"{0}\",\"time\":\"{1}\",\"instrument\":\"{2}\",\"action\":\"{3}\",\"marketPosition\":\"{4}\",\"quantity\":{5},\"price\":{6},\"commission\":{7}}}",
                        EscapeJson(exec.ExecutionId ?? string.Empty),
                        exec.Time.ToUniversalTime().ToString("o", CultureInfo.InvariantCulture),
                        EscapeJson(exec.Instrument.FullName ?? string.Empty),
                        EscapeJson(act),
                        EscapeJson(exec.MarketPosition.ToString()),
                        exec.Quantity,
                        exec.Price.ToString("F2", CultureInfo.InvariantCulture),
                        exec.Commission.ToString("F2", CultureInfo.InvariantCulture));
                    execJsonList.Add(eJson);
                }
            }
            catch { }

            string executionsArrayJson = "[" + string.Join(",", execJsonList.ToArray()) + "]";

            // Trade Performance extraction via SystemPerformance.Calculate with historical executions
            string performanceJson = "{}";
            List<string> tradesJsonList = new List<string>();
            Dictionary<string, double> dailyMap = new Dictionary<string, double>();
            double? cumulativeNetProfit = null;

            try
            {
                if (allExecsList.Count > 0)
                {
                    SystemPerformance perf = SystemPerformance.Calculate(allExecsList);
                    if (perf != null && perf.AllTrades != null)
                    {
                        var allPerf = perf.AllTrades.TradesPerformance;
                        double? winRate = SafeDouble(allPerf.Probability * 100.0);
                        double? profitFactor = SafeDouble(allPerf.ProfitFactor);
                        int totalTrades = allPerf.TradesCount;
                        double? grossProfit = SafeDouble(allPerf.GrossProfit);
                        double? grossLoss = SafeDouble(allPerf.GrossLoss);
                        double? netProfit = SafeDouble(allPerf.NetProfit);
                        cumulativeNetProfit = netProfit;
                        double? totalCommission = SafeDouble(allPerf.TotalCommission);
                        double? avgProfit = allPerf.Currency != null ? SafeDouble(allPerf.Currency.AverageProfit) : null;
                        double? largestWinner = allPerf.Currency != null ? SafeDouble(allPerf.Currency.LargestWinner) : null;
                        double? largestLoser = allPerf.Currency != null ? SafeDouble(allPerf.Currency.LargestLoser) : null;
                        int maxConsecWinners = allPerf.MaxConsecutiveWinner;
                        int maxConsecLosers = allPerf.MaxConsecutiveLoser;

                        int longCount = 0;
                        double? longWinRate = null;
                        double? longProfit = null;
                        if (perf.LongTrades != null && perf.LongTrades.TradesPerformance != null)
                        {
                            longCount = perf.LongTrades.TradesPerformance.TradesCount;
                            longWinRate = SafeDouble(perf.LongTrades.TradesPerformance.Probability * 100.0);
                            longProfit = SafeDouble(perf.LongTrades.TradesPerformance.NetProfit);
                        }

                        int shortCount = 0;
                        double? shortWinRate = null;
                        double? shortProfit = null;
                        if (perf.ShortTrades != null && perf.ShortTrades.TradesPerformance != null)
                        {
                            shortCount = perf.ShortTrades.TradesPerformance.TradesCount;
                            shortWinRate = SafeDouble(perf.ShortTrades.TradesPerformance.Probability * 100.0);
                            shortProfit = SafeDouble(perf.ShortTrades.TradesPerformance.NetProfit);
                        }

                        int winningTrades = 0;
                        int losingTrades = 0;
                        int evenTrades = 0;

                        // Order trades descending by exit time so recent trades are first in JSON
                        var sortedTrades = perf.AllTrades.OrderByDescending(t => t.Exit != null ? t.Exit.Time : (t.Entry != null ? t.Entry.Time : DateTime.MinValue)).ToList();

                        foreach (Trade tr in sortedTrades)
                        {
                            double trProfit = tr.ProfitCurrency;
                            double trComm = tr.Commission;
                            double trNet = trProfit - trComm;

                            if (trNet > 0.0001) winningTrades++;
                            else if (trNet < -0.0001) losingTrades++;
                            else evenTrades++;

                            // Aggregate daily P&L by exit date
                            if (tr.Exit != null)
                            {
                                string dKey = tr.Exit.Time.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
                                if (!dailyMap.ContainsKey(dKey)) dailyMap[dKey] = 0.0;
                                dailyMap[dKey] += trNet;
                            }

                            if (tradesJsonList.Count < 100)
                            {
                                string dir = "Unknown";
                                double entryP = 0.0;
                                DateTime entryT = DateTime.UtcNow;
                                string inst = "Unknown";
                                if (tr.Entry != null)
                                {
                                    dir = tr.Entry.MarketPosition.ToString();
                                    entryP = tr.Entry.Price;
                                    entryT = tr.Entry.Time;
                                    if (tr.Entry.Instrument != null) inst = tr.Entry.Instrument.FullName;
                                }

                                double exitP = tr.Exit != null ? tr.Exit.Price : 0.0;
                                DateTime exitT = tr.Exit != null ? tr.Exit.Time : DateTime.UtcNow;

                                string trJson = string.Format(CultureInfo.InvariantCulture,
                                    "{{\"tradeNum\":{0},\"instrument\":\"{1}\",\"direction\":\"{2}\",\"entryTime\":\"{3}\",\"exitTime\":\"{4}\",\"entryPrice\":{5},\"exitPrice\":{6},\"quantity\":{7},\"netPnl\":{8},\"commission\":{9},\"mae\":{10},\"mfe\":{11}}}",
                                    tr.TradeNumber,
                                    EscapeJson(inst),
                                    EscapeJson(dir),
                                    entryT.ToUniversalTime().ToString("o", CultureInfo.InvariantCulture),
                                    exitT.ToUniversalTime().ToString("o", CultureInfo.InvariantCulture),
                                    entryP.ToString("F2", CultureInfo.InvariantCulture),
                                    exitP.ToString("F2", CultureInfo.InvariantCulture),
                                    tr.Quantity,
                                    trNet.ToString("F2", CultureInfo.InvariantCulture),
                                    trComm.ToString("F2", CultureInfo.InvariantCulture),
                                    tr.MaeCurrency.ToString("F2", CultureInfo.InvariantCulture),
                                    tr.MfeCurrency.ToString("F2", CultureInfo.InvariantCulture));
                                tradesJsonList.Add(trJson);
                            }
                        }

                        performanceJson = string.Format(CultureInfo.InvariantCulture,
                            "{{\"winRate\":{0},\"profitFactor\":{1},\"totalTrades\":{2},\"winningTrades\":{3},\"losingTrades\":{4},\"evenTrades\":{5},\"grossProfit\":{6},\"grossLoss\":{7},\"netProfit\":{8},\"totalCommission\":{9},\"averageProfit\":{10},\"largestWinner\":{11},\"largestLoser\":{12},\"maxConsecutiveWinners\":{13},\"maxConsecutiveLosers\":{14},\"longCount\":{15},\"longProfit\":{16},\"longWinRate\":{17},\"shortCount\":{18},\"shortProfit\":{19},\"shortWinRate\":{20}}}",
                            FormatNullableDouble(winRate),
                            FormatNullableDouble(profitFactor),
                            totalTrades,
                            winningTrades,
                            losingTrades,
                            evenTrades,
                            FormatNullableDouble(grossProfit),
                            FormatNullableDouble(grossLoss),
                            FormatNullableDouble(netProfit),
                            FormatNullableDouble(totalCommission),
                            FormatNullableDouble(avgProfit),
                            FormatNullableDouble(largestWinner),
                            FormatNullableDouble(largestLoser),
                            maxConsecWinners,
                            maxConsecLosers,
                            longCount,
                            FormatNullableDouble(longProfit),
                            FormatNullableDouble(longWinRate),
                            shortCount,
                            FormatNullableDouble(shortProfit),
                            FormatNullableDouble(shortWinRate));
                    }
                }
            }
            catch (Exception ex)
            {
                LogMessage("Trade performance calc error: " + ex.Message);
            }

            string tradesArrayJson = "[" + string.Join(",", tradesJsonList.ToArray()) + "]";

            // Format dailyPnL JSON
            List<string> dailyPairs = new List<string>();
            foreach (var kvp in dailyMap)
            {
                dailyPairs.Add(string.Format(CultureInfo.InvariantCulture, "\"{0}\":{1:F2}", kvp.Key, kvp.Value));
            }
            string dailyPnLJson = "{" + string.Join(",", dailyPairs.ToArray()) + "}";

            // Account balance & cash metrics
            double startingCash = account.SimulatorInitialCash > 0 ? account.SimulatorInitialCash : 100000.0;
            double? grossRealized = GetSafeAccountValue(account, AccountItem.GrossRealizedProfitLoss);
            double? commission = GetSafeAccountValue(account, AccountItem.Commission);
            if ((!commission.HasValue || commission.Value == 0.0) && grossRealized.HasValue && realized.HasValue && grossRealized.Value > realized.Value)
            {
                commission = grossRealized.Value - realized.Value;
            }
            double? cashValue = GetSafeAccountValue(account, AccountItem.CashValue);
            if (!cashValue.HasValue || cashValue.Value == 0.0)
            {
                cashValue = GetSafeAccountValue(account, AccountItem.TotalCashBalance);
            }
            if (!cashValue.HasValue || cashValue.Value == 0.0)
            {
                cashValue = GetSafeAccountValue(account, AccountItem.NetLiquidation);
            }

            double? sodCash = GetSafeAccountValue(account, AccountItem.SodCashValue);
            if (!sodCash.HasValue || sodCash.Value == 0.0)
            {
                sodCash = GetSafeAccountValue(account, AccountItem.SodLiquidatingValue);
            }

            // Calculate historicalNetCash taking into account 35-day performance
            double historicalNetCash = (cashValue.HasValue && cashValue.Value > 0.0)
                ? cashValue.Value
                : (startingCash + (cumulativeNetProfit ?? (realized ?? 0.0)) + (unrealized ?? 0.0));

            double? buyingPower = GetSafeAccountValue(account, AccountItem.BuyingPower);
            double? netLiquidation = (GetSafeAccountValue(account, AccountItem.NetLiquidation) != null && GetSafeAccountValue(account, AccountItem.NetLiquidation) > 0)
                ? GetSafeAccountValue(account, AccountItem.NetLiquidation)
                : historicalNetCash;
            double? initialMargin = GetSafeAccountValue(account, AccountItem.InitialMargin);
            double? maintMargin = GetSafeAccountValue(account, AccountItem.MaintenanceMargin);
            double? excessMargin = GetSafeAccountValue(account, AccountItem.ExcessMaintenanceMargin);
            double? trailingMaxDrawdown = GetSafeAccountValue(account, AccountItem.TrailingMaxDrawdown);

            string metricsJson = string.Format(CultureInfo.InvariantCulture,
                "{{\"grossRealized\":{0},\"commission\":{1},\"cashValue\":{2},\"buyingPower\":{3},\"netLiquidation\":{4},\"initialMargin\":{5},\"maintMargin\":{6},\"excessMargin\":{7},\"trailingMaxDrawdown\":{8},\"sodCash\":{9},\"startingCash\":{10},\"cumulativeNetProfit\":{11},\"historicalNetCash\":{12}}}",
                FormatNullableDouble(grossRealized),
                FormatNullableDouble(commission),
                FormatNullableDouble(cashValue ?? historicalNetCash),
                FormatNullableDouble(buyingPower),
                FormatNullableDouble(netLiquidation),
                FormatNullableDouble(initialMargin),
                FormatNullableDouble(maintMargin),
                FormatNullableDouble(excessMargin),
                FormatNullableDouble(trailingMaxDrawdown),
                FormatNullableDouble(sodCash),
                startingCash.ToString("F2", CultureInfo.InvariantCulture),
                FormatNullableDouble(cumulativeNetProfit),
                historicalNetCash.ToString("F2", CultureInfo.InvariantCulture));

            // Orders & Brackets extraction
            int totalOrders = 0;
            int filledStops = 0;
            int filledTargets = 0;
            int workingOrders = 0;
            int workingStops = 0;
            int workingTargets = 0;
            int cancelledOrders = 0;
            List<string> recentOrdersJsonList = new List<string>();

            try
            {
                lock (account.Orders)
                {
                    totalOrders = account.Orders.Count;
                    var sortedOrders = account.Orders.OrderByDescending(o => o.Time).ToList();

                    foreach (Order ord in sortedOrders)
                    {
                        if (ord == null) continue;
                        string oName = ord.Name ?? string.Empty;
                        bool isStop = oName.IndexOf("stop", StringComparison.OrdinalIgnoreCase) >= 0 ||
                                     ord.OrderType == OrderType.StopMarket ||
                                     ord.OrderType == OrderType.StopLimit;
                        bool isTarget = oName.IndexOf("target", StringComparison.OrdinalIgnoreCase) >= 0 ||
                                       oName.IndexOf("profit", StringComparison.OrdinalIgnoreCase) >= 0 ||
                                       ord.OrderType == OrderType.Limit;

                        if (ord.OrderState == OrderState.Filled)
                        {
                            if (isStop) filledStops++;
                            else if (isTarget) filledTargets++;
                        }
                        else if (ord.OrderState == OrderState.Working || ord.OrderState == OrderState.Accepted)
                        {
                            workingOrders++;
                            if (isStop) workingStops++;
                            else if (isTarget) workingTargets++;
                        }
                        else if (ord.OrderState == OrderState.Cancelled)
                        {
                            cancelledOrders++;
                        }

                        if (recentOrdersJsonList.Count < 50)
                        {
                            string inst = ord.Instrument != null ? ord.Instrument.FullName : "Unknown";
                            string ordJson = string.Format(CultureInfo.InvariantCulture,
                                "{{\"id\":\"{0}\",\"name\":\"{1}\",\"time\":\"{2}\",\"instrument\":\"{3}\",\"action\":\"{4}\",\"orderType\":\"{5}\",\"state\":\"{6}\",\"quantity\":{7},\"filled\":{8},\"avgFillPrice\":{9},\"limitPrice\":{10},\"stopPrice\":{11}}}",
                                EscapeJson(ord.OrderId ?? ord.Id.ToString()),
                                EscapeJson(oName),
                                ord.Time.ToUniversalTime().ToString("o", CultureInfo.InvariantCulture),
                                EscapeJson(inst),
                                EscapeJson(ord.OrderAction.ToString()),
                                EscapeJson(ord.OrderTypeString ?? ord.OrderType.ToString()),
                                EscapeJson(ord.OrderState.ToString()),
                                ord.Quantity,
                                ord.Filled,
                                ord.AverageFillPrice.ToString("F2", CultureInfo.InvariantCulture),
                                ord.LimitPrice.ToString("F2", CultureInfo.InvariantCulture),
                                ord.StopPrice.ToString("F2", CultureInfo.InvariantCulture));
                            recentOrdersJsonList.Add(ordJson);
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                LogMessage("Orders extraction error: " + ex.Message);
            }

            string ordersJson = string.Format(CultureInfo.InvariantCulture,
                "{{\"stats\":{{\"totalOrders\":{0},\"filledStops\":{1},\"filledTargets\":{2},\"workingOrders\":{3},\"workingStops\":{4},\"workingTargets\":{5},\"cancelledOrders\":{6}}},\"recent\":[{7}]}}",
                totalOrders,
                filledStops,
                filledTargets,
                workingOrders,
                workingStops,
                workingTargets,
                cancelledOrders,
                string.Join(",", recentOrdersJsonList.ToArray()));

            string fullPayload = string.Format(CultureInfo.InvariantCulture,
                "{{\"accountName\":\"{0}\",\"accountAlias\":\"{1}\",\"environment\":\"{2}\",\"sequence\":{3},\"sourceTimestamp\":\"{4}\",\"connectionState\":\"{5}\",\"denomination\":\"{6}\",\"pnl\":{7},\"positions\":{8},\"metrics\":{9},\"executions\":{10},\"performance\":{11},\"trades\":{12},\"orders\":{13},\"dailyPnL\":{14}}}",
                EscapeJson(account.Name),
                EscapeJson(account.Name),
                "UNKNOWN",
                seq,
                isoNow,
                EscapeJson(connState),
                EscapeJson(denomination),
                pnlJson,
                positionsArrayJson,
                metricsJson,
                executionsArrayJson,
                performanceJson,
                tradesArrayJson,
                ordersJson,
                dailyPnLJson);

            return fullPayload;
        }
        private static double? SafeDouble(double val)
        {
            if (double.IsNaN(val) || double.IsInfinity(val)) return null;
            return val;
        }

        private double? GetSafeAccountValue(Account account, AccountItem item)
        {
            try
            {
                double val = account.Get(item, account.Denomination);
                if (double.IsNaN(val) || double.IsInfinity(val) || val <= -999999999.0)
                {
                    return null;
                }
                return val;
            }
            catch
            {
                return null;
            }
        }

        private void SendSnapshot(string jsonPayload)
        {
            if (string.IsNullOrEmpty(_curlConfigPath) || !File.Exists(_curlConfigPath)) return;

            try
            {
                try
                {
                    string dbgPath = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "TraderSnapshot", "last_payload.json");
                    File.WriteAllText(dbgPath, jsonPayload, Encoding.UTF8);
                }
                catch { }

                ProcessStartInfo psi = new ProcessStartInfo
                {
                    FileName = "curl.exe",
                    Arguments = "-s -w \"\nHTTP_STATUS:%{http_code}\" -K \"" + _curlConfigPath + "\"",
                    RedirectStandardInput = true,
                    RedirectStandardOutput = true,
                    RedirectStandardError = true,
                    UseShellExecute = false,
                    CreateNoWindow = true
                };

                using (Process proc = Process.Start(psi))
                {
                    if (proc != null)
                    {
                        using (StreamWriter sw = proc.StandardInput)
                        {
                            sw.Write(jsonPayload);
                            sw.Flush();
                        }
                        string status = proc.StandardOutput.ReadToEnd();
                        string err = proc.StandardError.ReadToEnd();
                        proc.WaitForExit(4000);

                        string fullOutput = (status ?? string.Empty).Trim();
                        if (!fullOutput.EndsWith("HTTP_STATUS:200"))
                        {
                            LogMessage(string.Format("Ingest error (exit={0}): {1}", proc.ExitCode, fullOutput.Replace("\r", "").Replace("\n", " ")));
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                // Never log secrets
                LogMessage("Ingest transmission failed: " + ex.Message);
            }
        }

        private static string FormatNullableDouble(double? val)
        {
            if (!val.HasValue) return "null";
            return val.Value.ToString("F2", CultureInfo.InvariantCulture);
        }

        private static string EscapeJson(string s)
        {
            if (string.IsNullOrEmpty(s)) return "";
            return s.Replace("\\", "\\\\").Replace("\"", "\\\"").Replace("\n", "\\n").Replace("\r", "\\r");
        }

        private static AddOnConfig ParseSimpleConfig(string json)
        {
            AddOnConfig cfg = new AddOnConfig();
            if (string.IsNullOrEmpty(json)) return cfg;

            Func<string, string> extractStr = delegate (string key)
            {
                int idx = json.IndexOf("\"" + key + "\"", StringComparison.OrdinalIgnoreCase);
                if (idx < 0) return null;
                int colon = json.IndexOf(':', idx);
                if (colon < 0) return null;
                int quoteStart = json.IndexOf('"', colon);
                if (quoteStart < 0) return null;
                int quoteEnd = json.IndexOf('"', quoteStart + 1);
                if (quoteEnd < 0) return null;
                return json.Substring(quoteStart + 1, quoteEnd - quoteStart - 1);
            };

            Func<string, int?> extractInt = delegate (string key)
            {
                int idx = json.IndexOf("\"" + key + "\"", StringComparison.OrdinalIgnoreCase);
                if (idx < 0) return null;
                int colon = json.IndexOf(':', idx);
                if (colon < 0) return null;
                int start = colon + 1;
                while (start < json.Length && (json[start] == ' ' || json[start] == '\t')) start++;
                int end = start;
                while (end < json.Length && (char.IsDigit(json[end]) || json[end] == '-')) end++;
                int res;
                if (int.TryParse(json.Substring(start, end - start), out res)) return res;
                return null;
            };

            string url = extractStr("IngestUrl");
            if (!string.IsNullOrEmpty(url)) cfg.IngestUrl = url;

            int? heartbeat = extractInt("HeartbeatIntervalSeconds");
            if (heartbeat.HasValue) cfg.HeartbeatIntervalSeconds = heartbeat.Value;

            int enabledIndex = json.IndexOf("\"Enabled\"", StringComparison.OrdinalIgnoreCase);
            if (enabledIndex >= 0)
            {
                int colon = json.IndexOf(':', enabledIndex);
                if (colon >= 0)
                {
                    string value = json.Substring(colon + 1).TrimStart();
                    cfg.Enabled = value.StartsWith("true", StringComparison.OrdinalIgnoreCase);
                }
            }

            return cfg;
        }

        private void LogMessage(string message)
        {
            try
            {
                NinjaTrader.Code.Output.Process(string.Format("[{0}] [TraderSnapshot] {1}", DateTime.Now.ToString("HH:mm:ss"), message), PrintTo.OutputTab1);
            }
            catch
            {
                // Silently ignore if output window not available
            }
        }
    }
}
