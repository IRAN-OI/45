<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
    <meta charset="UTF-8">
    <title>فایل app.js اصلاح شده</title>
    <style>
        body {
            font-family: 'Vazir', Tahoma, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            padding: 20px;
            margin: 0;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
            background: white;
            border-radius: 15px;
            padding: 30px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
        }
        h1 {
            color: #333;
            border-bottom: 3px solid #667eea;
            padding-bottom: 10px;
            margin-bottom: 20px;
        }
        .code-container {
            background: #1e1e1e;
            color: #d4d4d4;
            padding: 20px;
            border-radius: 10px;
            overflow-x: auto;
            font-family: 'Consolas', 'Monaco', monospace;
            font-size: 14px;
            line-height: 1.6;
            position: relative;
        }
        .copy-btn {
            position: absolute;
            top: 10px;
            left: 10px;
            background: #667eea;
            color: white;
            border: none;
            padding: 8px 16px;
            border-radius: 5px;
            cursor: pointer;
            font-size: 13px;
            transition: all 0.3s;
        }
        .copy-btn:hover {
            background: #764ba2;
            transform: translateY(-2px);
        }
        .copy-btn:active {
            transform: translateY(0);
        }
        .success-message {
            background: #22c55e;
            color: white;
            padding: 15px;
            border-radius: 8px;
            margin-bottom: 20px;
            display: none;
            align-items: center;
            gap: 10px;
        }
        .success-message.show {
            display: flex;
            animation: slideDown 0.3s ease;
        }
        @keyframes slideDown {
            from { opacity: 0; transform: translateY(-10px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .warning {
            background: #fbbf24;
            color: #000;
            padding: 15px;
            border-radius: 8px;
            margin-bottom: 20px;
        }
        pre {
            margin: 0;
            white-space: pre-wrap;
            word-wrap: break-word;
        }
        .highlight-add {
            background: rgba(34, 197, 94, 0.2);
            display: inline-block;
            width: 100%;
            margin: 2px 0;
        }
        .highlight-change {
            background: rgba(251, 191, 36, 0.2);
            display: inline-block;
            width: 100%;
            margin: 2px 0;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>📄 فایل app.js کاملاً اصلاح شده</h1>
        
        <div class="success-message" id="successMsg">
            ✅ کد با موفقیت کپی شد! حالا فایل app.js رو باز کن و کل محتواش رو با این کد جایگزین کن.
        </div>
        
        <div class="warning">
            ⚠️ <strong>توجه:</strong> کل محتوای فایل app.js رو پاک کن و این کد جدید رو جایگزینش کن!
        </div>
        
        <div class="code-container">
            <button class="copy-btn" onclick="copyCode()">📋 کپی کل کد</button>
            <pre><code id="appCode">class MarketOIAnalysis {
    constructor() {
        this.data = {};
        this.dates = ['14040726', '14040727', '14040728', '14040729', '14040730','14040803','14040804','14040805','14040806'];
        this.chart = null;
        this.maxDisplayDays = 21; // حداکثر 21 روز نمایش
    }

    async init() {
        try {
            await this.loadAllData();
            this.calculateMarketOI();
            this.renderChart();
            this.updateStats();
            this.addTooltips();
        } catch (error) {
            console.error('خطا در اجرای برنامه:', error);
        }
    }

    async loadAllData() {
        for (const date of this.dates) {
            try {
                const response = await fetch(`processed_data_${date}.json`);
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const jsonData = await response.json();
                this.data[date] = jsonData;
                console.log(`✅ ${date}: ${jsonData.length} نماد بارگذاری شد`);
            } catch (error) {
                console.error(`❌ خطا در بارگذاری ${date}:`, error);
            }
        }
    }

    getDisplayDates() {
        // اگر بیشتر از 21 روز داده داریم، فقط 21 روز آخر رو نشون بده
        if (this.dates.length > this.maxDisplayDays) {
            return this.dates.slice(-this.maxDisplayDays);
        }
        return this.dates;
    }

    calculateMarketOI() {
        this.marketOI = {};

        for (const date of this.dates) {
            if (!this.data[date]) continue;

            let totalBuyOI = 0;
            let totalSellOI = 0;
            let totalWeight = 0;
            let validSymbols = 0;

            // فیلتر: حجم 7 روزه >= 60% حجم ماهانه
            const filteredData = this.data[date].filter(item => {
                return item.volume_7days >= (0.6 * item.monthly_volume);
            });

            filteredData.forEach(item => {
                const weight = item.volume_7days;

                // محاسبه OI خرید با وزن حجم
                let buyOI = 0;
                if (item.buy_ratio < 1) {
                    buyOI = (1 - item.buy_ratio) * weight;
                } else {
                    buyOI = -(item.buy_ratio - 1) * weight;
                }

                // محاسبه OI فروش با وزن حجم
                let sellOI = 0;
                if (item.sell_ratio > 1) {
                    sellOI = (item.sell_ratio - 1) * weight;
                } else {
                    sellOI = -(1 - item.sell_ratio) * weight;
                }

                totalBuyOI += buyOI;
                totalSellOI += sellOI;
                totalWeight += weight;
                validSymbols++;
            });

            // میانگین وزنی
            if (totalWeight > 0) {
                this.marketOI[date] = {
                    buyOI: totalBuyOI / totalWeight,
                    sellOI: totalSellOI / totalWeight,
                    <span class="highlight-change">netOI: (totalBuyOI - totalSellOI) / totalWeight,  // اصلاح شد: از + به -</span>
                    symbolCount: validSymbols,
                    totalSymbols: this.data[date].length,
                    filteredSymbols: filteredData.length,
                    totalVolume: totalWeight
                };
            }
        }
    }

    <span class="highlight-add">// تابع جدید اضافه شده
    calculateMovingAverage(data, period) {
        const result = [];
        for (let i = 0; i < data.length; i++) {
            if (i < period - 1) {
                result.push(null);
            } else {
                let sum = 0;
                for (let j = 0; j < period; j++) {
                    sum += data[i - j];
                }
                result.push(sum / period);
            }
        }
        return result;
    }</span>

    renderChart() {
        const canvas = document.getElementById('oiChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const displayDates = this.getDisplayDates();

        const labels = displayDates.map(d => this.formatDate(d));
        const buyData = displayDates.map(d => this.marketOI[d]?.buyOI || 0);
        const sellData = displayDates.map(d => this.marketOI[d]?.sellOI || 0);
        const netData = displayDates.map(d => this.marketOI[d]?.netOI || 0);

        // محاسبه moving average با نصف روزهای نمایشی
        const maPeriod = Math.max(2, Math.floor(displayDates.length / 2));
        const trendData = this.calculateMovingAverage(netData, maPeriod);

        <span class="highlight-add">// رنگ نقاط بر اساس مقدار منفی یا مثبت
        const pointColors = netData.map(value =>
            value < 0 ? 'rgba(34, 197, 94, 1)' : 'rgba(239, 68, 68, 1)'
        );</span>

        this.chart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'OI خرید',
                        data: buyData,
                        backgroundColor: 'rgba(34, 197, 94, 0.7)',
                        borderColor: 'rgba(34, 197, 94, 1)',
                        borderWidth: 2,
                        borderRadius: 8,
                        barThickness: displayDates.length > 10 ? 25 : 40,
                        <span class="highlight-add">order: 2  // میله‌ها جلو</span>
                    },
                    {
                        label: 'OI فروش',
                        data: sellData,
                        backgroundColor: 'rgba(239, 68, 68, 0.7)',
                        borderColor: 'rgba(239, 68, 68, 1)',
                        borderWidth: 2,
                        borderRadius: 8,
                        barThickness: displayDates.length > 10 ? 25 : 40,
                        <span class="highlight-add">order: 2  // میله‌ها جلو</span>
                    },
                    {
                        label: 'خالص OI',
                        data: netData,
                        type: 'line',
                        borderColor: 'rgba(251, 191, 36, 1)',
                        backgroundColor: 'rgba(251, 191, 36, 0.1)',
                        borderWidth: 3,
                        pointRadius: 5,
                        <span class="highlight-change">pointBackgroundColor: pointColors,  // رنگ پویا
                        pointBorderColor: pointColors,      // رنگ پویا</span>
                        tension: 0.2,
                        <span class="highlight-add">order: 1  // خط وسط</span>
                    },
                    {
                        label: `خط روند (MA ${maPeriod})`,
                        data: trendData,
                        type: 'line',
                        borderColor: 'rgba(156, 163, 175, 0.8)',
                        borderWidth: 2,
                        borderDash: [5, 5],
                        pointRadius: 0,
                        tension: 0.3,
                        fill: false,
                        <span class="highlight-add">order: 0  // خط عقب</span>
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        position: 'top',
                        labels: {
                            font: { size: 14 },
                            padding: 15,
                            usePointStyle: true
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0,0,0,0.8)',
                        padding: 12,
                        displayColors: true,
                        callbacks: {
                            afterLabel: function(context) {
                                const date = displayDates[context.dataIndex];
                                const data = this.marketOI[date];
                                if (data) {
                                    return `تعداد نماد فیلتر شده: ${data.filteredSymbols} از ${data.totalSymbols}`;
                                }
                            }.bind(this)
                        }
                    }
                },
                scales: {
                    x: {
                        grid: { color: 'rgba(107, 114, 128, 0.1)' },
                        ticks: {
                            font: { size: displayDates.length > 15 ? 10 : 12 },
                            color: '#6B7280',
                            maxRotation: 45,
                            minRotation: displayDates.length > 10 ? 45 : 0
                        }
                    },
                    y: {
                        grid: { color: 'rgba(107, 114, 128, 0.1)' },
                        ticks: {
                            font: { size: 12 },
                            color: '#6B7280',
                            callback: function(value) {
                                return value.toFixed(2);
                            }
                        },
                        title: {
                            display: true,
                            text: 'Open Interest (میانگین وزنی)',

font: { size: 14 }

}

}

}

}

});

}

addTooltips() {

// Tooltip برای کارت‌های آماری

const tooltipData = {

‘buyOI’: ‘قدرت خریداران بازار - هرچه منفی‌تر، تمایل خرید بیشتر’,

‘sellOI’: ‘قدرت فروشندگان بازار - هرچه مثبت‌تر، فشار فروش بیشتر’,

‘netOI’: ‘خالص OI = OI خرید - OI فروش (منفی ⇢ بازار مثبت)’,

‘trend’: ‘روند کلی بر اساس تغییرات چند روزه اخیر’

};

Object.entries(tooltipData).forEach(([id, text]) => {

const element = document.getElementById(id);

if (element) {

element.title = text;

}

});

}

updateStats() {

const displayDates = this.getDisplayDates();

const lastDate = displayDates[displayDates.length - 1];

const firstDate = displayDates[0];

const lastOI = this.marketOI[lastDate];

const firstOI = this.marketOI[firstDate];

if (lastOI && firstOI) {

document.getElementById(‘buyOI’).textContent = lastOI.buyOI.toFixed(3);

document.getElementById(‘sellOI’).textContent = lastOI.sellOI.toFixed(3);

document.getElementById(‘netOI’).textContent = lastOI.netOI.toFixed(3);

const netChange = ((lastOI.netOI - firstOI.netOI) / Math.abs(firstOI.netOI || 1)) * 100;

const trend = this.analyzeTrend();

document.getElementById(‘trend’).textContent = trend.text;

document.getElementById(‘trend’).className = stat-value ${trend.class};

}

}

analyzeTrend() {

const displayDates = this.getDisplayDates();

const values = displayDates.map(d => this.marketOI[d]?.netOI || 0);

const lastValue = values.at(-1);

const avg = values.reduce((a, b) => a + b, 0) / values.length;

if (lastValue > 0.05 && avg > 0) return { text: ‘🚀 صعودی قوی’, class: ‘positive’ };

if (lastValue > 0) return { text: ‘📈 صعودی’, class: ‘positive’ };

if (lastValue < -0.05) return { text: ‘📉 نزولی’, class: ‘negative’ };

return { text: ‘➖ خنثی’, class: ‘’ };

}

formatDate(dateStr) {

return dateStr.length === 8 ? ${dateStr.slice(4,6)}/${dateStr.slice(6,8)} : dateStr;

}

}

document.addEventListener(‘DOMContentLoaded’, () => {

new MarketOIAnalysis().init();

});

function copyCode() {

const code = document.getElementById(‘appCode’).innerText;

navigator.clipboard.writeText(code).then(() => {

const msg = document.getElementById(‘successMsg’);

msg.classList.add(‘show’);

setTimeout(() => msg.classList.remove(‘show’), 2000);

});

}

</code></pre>

</div>

</div>

</body>

</html>

</html_artifact>