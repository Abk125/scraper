const puppeteer = require('puppeteer');

(async () => {
    // راه‌اندازی مرورگر
    const browser = await puppeteer.launch({ headless: true ,  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
    const page = await browser.newPage();

    const url = 'https://www.digikala.com/search/category-airfryer/';
    await page.goto(url, { waitUntil: 'networkidle0', timeout: 60000 }); 
   console.log('scraping...')
    // تابع برای اسکرول صفحه
    const scrollPage = async () => {
        await page.evaluate(() => {
            window.scrollBy(0, window.innerHeight); 
        });
    };

    
    let productNames = [];

    while (true) {
       
        await scrollPage();

     
        await new Promise(resolve => setTimeout(resolve, 1500));

    
        const newProducts = await page.evaluate(() => {
          
            const names = Array.from(document.querySelectorAll('.styles_VerticalProductCard__productTitle__6zjjN')).map(el => el.innerText.trim());
           
            const prices = Array.from(document.querySelectorAll('span[data-testid="price-final"]')).map(el => el.innerText.trim());

           
            return names.map((name, index) => ({
                name,
                price: prices[index] || 'ناموجود' 
            }));
        });

       

        productNames = [...productNames, ...newProducts];
        const reachedEnd = await page.evaluate(() => {
            // جستجوی محصولات "ناموجود"
            const elements = document.querySelectorAll('.flex.items-center.justify-end.gap-1.text-neutral-400.text-h5.grow');
            for (let element of elements) {
                const span = element.querySelector('span');
                if (span && span.textContent.trim() === 'ناموجود') {
                    return true; // اگر "ناموجود" یافت شد، متوقف می‌شود
                }
            }
        
            // جستجو برای رسیدن به کلاس هدف
            const targetElement = document.querySelector('.font-body.flex.justify-center.items-center');
            if (targetElement !== null) {
                return true; // اگر المنت پیدا شد، متوقف می‌شود
            }
        
            return false; // در غیر اینصورت اسکرپینگ ادامه می‌یابد
        });
     
        if (reachedEnd) {
            console.log('end');
            break;
        }
    }

    console.log(`product sum: ${productNames.length}`); 
    // ذخیره در فایل JSON
    const fs = require('fs');
    fs.writeFileSync('productNames5.json', JSON.stringify(productNames, null, 2));
    if (productNames.length === 0) {
        console.log('هیچ نام محصولی پیدا نشد!');
    }
    // بستن مرورگر
    await browser.close();
})();
