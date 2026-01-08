// JS/data.js

// 1. 菜單類別定義
export const menuCategories = [
    { id: 'all', name: '全部' },
    { id: 'cocktail', name: '調酒' },
    { id: 'straight', name: '純飲' },
    { id: 'shot', name: 'Shot' },
    { id: 'beer', name: '啤酒' },
    { id: 'coffee', name: '咖啡' },
    { id: 'drink', name: '飲料' },
    { id: 'bbq', name: '燒烤' },
    { id: 'main', name: '主餐' },
    { id: 'fried', name: '炸物' },
    { id: 'toast', name: '厚片' },
    { id: 'dessert', name: '甜點' },
    { id: 'other', name: '其他' }
];

// 2. 選項模組
const meatOptions = { name: "肉品", choices: ["牛肉", "豬肉", "蝦仁"] };
const meatOptions2 = { name: "肉品", choices: ["牛肉", "豬肉", "雞肉"] };
const spicyOptions = { name: "辣度", choices: ["不辣", "小辣", "中辣", "大辣"] };

// 3. 完整菜單項目
export const menuItems = [
    // --- 調酒 (Cocktail) ---
    { name: "高球", price: 250, category: "cocktail", subcategory: "$250 調酒" },
    { name: "琴通寧", price: 250, category: "cocktail", subcategory: "$250 調酒" },
    { name: "螺絲起子", price: 250, category: "cocktail", subcategory: "$250 調酒" },
    { name: "藍色珊瑚礁", price: 250, category: "cocktail", subcategory: "$250 調酒" },
    { name: "龍舌蘭日出", price: 250, category: "cocktail", subcategory: "$250 調酒" },

    { name: "白色俄羅斯", price: 280, category: "cocktail", subcategory: "$280 調酒" },
    { name: "性感海灘", price: 280, category: "cocktail", subcategory: "$280 調酒" },
    { name: "威士忌酸", price: 280, category: "cocktail", subcategory: "$280 調酒" },
    { name: "惡魔", price: 280, category: "cocktail", subcategory: "$280 調酒" },
    { name: "梅夢", price: 280, category: "cocktail", subcategory: "$280 調酒" },
    { name: "輕浪蘭夢", price: 280, category: "cocktail", subcategory: "$280 調酒" },
    { name: "暮色梅影", price: 280, category: "cocktail", subcategory: "$280 調酒" },
    { name: "醉椰落日", price: 280, category: "cocktail", subcategory: "$280 調酒" },
    { name: "晨曦花露", price: 280, category: "cocktail", subcategory: "$280 調酒" },
    { name: "隱藏特調", price: 280, category: "cocktail", subcategory: "$280 調酒" }, 

    { name: "橙韻旋律", price: 320, category: "cocktail", subcategory: "$320 調酒" },
    { name: "莫希托", price: 320, category: "cocktail", subcategory: "$320 調酒" },
    { name: "長島冰茶", price: 320, category: "cocktail", subcategory: "$320 調酒" },
    { name: "內格羅尼", price: 320, category: "cocktail", subcategory: "$320 調酒" },
    { name: "咖啡馬丁尼", price: 320, category: "cocktail", subcategory: "$320 調酒" },
    { name: "雅茗", price: 320, category: "cocktail", subcategory: "$320 調酒" },
    { name: "幽香琥珀", price: 320, category: "cocktail", subcategory: "$320 調酒" },
    { name: "琴盈紅酸", price: 320, category: "cocktail", subcategory: "$320 調酒" },
    { name: "微醺榛情", price: 320, category: "cocktail", subcategory: "$320 調酒" },

    { name: "小熊軟糖", price: 300, category: "cocktail", subcategory: "無酒精調酒" },
    { name: "桂花晨露", price: 300, category: "cocktail", subcategory: "無酒精調酒" },
    { name: "玫瑰紅茶", price: 300, category: "cocktail", subcategory: "無酒精調酒" },
    { name: "珍珠奶茶", price: 300, category: "cocktail", subcategory: "無酒精調酒" },
    { name: "紅豆牛奶", price: 300, category: "cocktail", subcategory: "無酒精調酒" },
    { name: "隱藏特調(無酒精)", price: 300, category: "cocktail", subcategory: "無酒精調酒" },

    // --- 純飲 (Straight) ---
    { name: "岩井(紅酒桶)", price: 200, category: "straight", subcategory: "$200 純飲" },
    { name: "鉑仕曼 12 年", price: 200, category: "straight", subcategory: "$200 純飲" },
    { name: "百富 12 年", price: 200, category: "straight", subcategory: "$200 純飲" },
    { name: "拉佛格", price: 200, category: "straight", subcategory: "$200 純飲" },
    { name: "蘇格登 12 年", price: 200, category: "straight", subcategory: "$200 純飲" },
    { name: "格蘭利威 12 年", price: 200, category: "straight", subcategory: "$200 純飲" },
    { name: "凱德漢 7 年", price: 200, category: "straight", subcategory: "$200 純飲" },

    { name: "響", price: 300, category: "straight", subcategory: "$300 純飲" },
    { name: "白州", price: 300, category: "straight", subcategory: "$300 純飲" },
    { name: "岩井(雪莉桶)", price: 300, category: "straight", subcategory: "$300 純飲" },
    { name: "大摩 12 年", price: 300, category: "straight", subcategory: "$300 純飲" },
    { name: "百富 14 年", price: 300, category: "straight", subcategory: "$300 純飲" },
    { name: "卡爾里拉", price: 300, category: "straight", subcategory: "$300 純飲" },

    // --- Shot ---
    { name: "伏特加", price: 100, category: "shot" },
    { name: "蘭姆酒", price: 100, category: "shot" },
    { name: "龍舌蘭", price: 100, category: "shot" },
    { name: "琴酒", price: 100, category: "shot" },
    { name: "威士忌", price: 100, category: "shot" },
    { name: "B52", price: 150, category: "shot" },
    { name: "薄荷奶糖", price: 150, category: "shot" },
    { name: "提拉米蘇", price: 150, category: "shot" },
    { name: "小愛爾蘭", price: 150, category: "shot" },

    // --- 啤酒 (Beer) ---
    { name: "百威", price: 120, category: "beer" },
    { name: "可樂娜", price: 120, category: "beer" },
    { name: "金樽", price: 150, category: "beer" },
    { name: "雪山", price: 150, category: "beer" },
    { name: "隱藏啤酒", price: 0, category: "beer" },

    // --- 咖啡 (Coffee) ---
    { name: "美式", price: 100, category: "coffee" },
    { name: "青檸美式", price: 120, category: "coffee" },
    { name: "冰橙美式", price: 150, category: "coffee" },
    { name: "拿鐵", price: 120, category: "coffee" },
    { name: "香草拿鐵", price: 120, category: "coffee" },
    { name: "榛果拿鐵", price: 150, category: "coffee" },
    { name: "摩卡拿鐵", price: 150, category: "coffee" },

    // --- 飲料 (Drink) ---
    { name: "可樂", price: 80, category: "drink" },
    { name: "雪碧", price: 80, category: "drink" },
    { name: "可爾必思", price: 80, category: "drink" },
    { name: "柳橙汁", price: 80, category: "drink" },
    { name: "蘋果汁", price: 80, category: "drink" },
    { name: "蔓越莓汁", price: 80, category: "drink" },
    { name: "紅茶", price: 80, category: "drink" },
    { name: "綠茶", price: 80, category: "drink" },
    { name: "烏龍茶", price: 80, category: "drink" },
    { name: "奶茶", price: 100, category: "drink" },

    // --- 燒烤 (BBQ) ---
    { name: "米血", price: 25, category: "bbq", subcategory: "熱門 (Popular)" },
    { name: "豆乾", price: 25, category: "bbq", subcategory: "熱門 (Popular)" },
    { name: "雞脖子", price: 25, category: "bbq", subcategory: "熱門 (Popular)" },
    { name: "小肉豆", price: 25, category: "bbq", subcategory: "熱門 (Popular)" },
    { name: "甜不辣", price: 25, category: "bbq", subcategory: "熱門 (Popular)" },
    { name: "鑫鑫腸", price: 25, category: "bbq", subcategory: "熱門 (Popular)" },
    { name: "百頁豆腐", price: 25, category: "bbq", subcategory: "熱門 (Popular)" },
    { name: "糯米腸", price: 25, category: "bbq", subcategory: "熱門 (Popular)" },
    { name: "豆包", price: 30, category: "bbq", subcategory: "熱門 (Popular)" },
    { name: "肥腸", price: 30, category: "bbq", subcategory: "熱門 (Popular)" },
    { name: "鱈魚丸", price: 30, category: "bbq", subcategory: "熱門 (Popular)" },
    { name: "豬捲蔥", price: 40, category: "bbq", subcategory: "熱門 (Popular)" },
    { name: "雞胸肉", price: 40, category: "bbq", subcategory: "熱門 (Popular)" },
    { name: "豬捲金針菇", price: 40, category: "bbq", subcategory: "熱門 (Popular)" },
    { name: "香腸", price: 40, category: "bbq", subcategory: "熱門 (Popular)" },
    { name: "牛肉串", price: 45, category: "bbq", subcategory: "熱門 (Popular)" },
    { name: "孜然羊肉串", price: 50, category: "bbq", subcategory: "熱門 (Popular)" },
    { name: "香蔥雞腿肉串", price: 55, category: "bbq", subcategory: "熱門 (Popular)" },
    { name: "香菇", price: 45, category: "bbq", subcategory: "熱門 (Popular)" },
    { name: "青椒", price: 45, category: "bbq", subcategory: "熱門 (Popular)" },
    { name: "櫛瓜", price: 45, category: "bbq", subcategory: "熱門 (Popular)" },
    { name: "四季豆", price: 45, category: "bbq", subcategory: "熱門 (Popular)" },
    { name: "杏包菇", price: 45, category: "bbq", subcategory: "熱門 (Popular)" },

    { name: "雞胗", price: 30, category: "bbq", subcategory: "雞肉類 (Chicken)" },
    { name: "雞心", price: 30, category: "bbq", subcategory: "雞肉類 (Chicken)" },
    { name: "雞翅", price: 30, category: "bbq", subcategory: "雞肉類 (Chicken)" },
    { name: "雞屁股", price: 30, category: "bbq", subcategory: "雞肉類 (Chicken)" },
    { name: "雞皮", price: 35, category: "bbq", subcategory: "雞肉類 (Chicken)" },
    { name: "大熱狗", price: 35, category: "bbq", subcategory: "雞肉類 (Chicken)" },
    { name: "鹹麻吉", price: 35, category: "bbq", subcategory: "雞肉類 (Chicken)" },
    { name: "花生麻吉", price: 35, category: "bbq", subcategory: "雞肉類 (Chicken)" },
    { name: "雞腿", price: 80, category: "bbq", subcategory: "雞肉類 (Chicken)" }, 

    { name: "A 糯米腸+香腸", price: 80, category: "bbq", subcategory: "花生糯米腸組合" },
    { name: "B 糯米腸+鹹豬肉", price: 100, category: "bbq", subcategory: "花生糯米腸組合" },
    { name: "C 糯米腸+香腸+鹹豬肉", price: 150, category: "bbq", subcategory: "花生糯米腸組合" },

    { name: "碳烤豆腐", price: 40, category: "bbq", subcategory: "隱藏限定" },
    { name: "牛蒡甜不辣", price: 40, category: "bbq", subcategory: "隱藏限定" },
    { name: "沙爹豬", price: 45, category: "bbq", subcategory: "隱藏限定" },
    { name: "洋蔥牛五花", price: 55, category: "bbq", subcategory: "隱藏限定" },
    { name: "香蔥牛五花", price: 55, category: "bbq", subcategory: "隱藏限定" },
    { name: "蕃茄牛五花", price: 55, category: "bbq", subcategory: "隱藏限定" },
    { name: "麝香牛五花", price: 55, category: "bbq", subcategory: "隱藏限定" },
    { name: "砂糖橘牛五花", price: 60, category: "bbq", subcategory: "隱藏限定" },
    { name: "碳烤雞排", price: 90, category: "bbq", subcategory: "隱藏限定" },
    { name: "碳烤魷魚", price: 200, category: "bbq", subcategory: "隱藏限定" },
    { name: "帶骨牛小排", price: 280, category: "bbq", subcategory: "隱藏限定" },

    // --- 主餐 ---
    { name: "炒飯", price: 90, category: "main", subcategory: "主餐", options: [meatOptions, spicyOptions] },
    { name: "日式炒烏龍麵", price: 150, category: "main", subcategory: "主餐", options: [meatOptions2, spicyOptions] },
    { name: "親子丼", price: 160, category: "main", subcategory: "主餐", options: [meatOptions2, spicyOptions] },
    { name: "酒蒸蛤蠣", price: 180, category: "main", subcategory: "主餐" },
    { name: "唐揚咖哩", price: 220, category: "main", subcategory: "主餐" },
    { name: "海鮮粥", price: 350, category: "main", subcategory: "主餐" },

    // 湯品
    { name: "蛤仔湯", price: 100, category: "main", subcategory: "湯品" },
    { name: "蚵仔湯", price: 100, category: "main", subcategory: "湯品" },
    { name: "福州丸湯", price: 100, category: "main", subcategory: "湯品" },
    { name: "蛤仔透抽", price: 180, category: "main", subcategory: "湯品" },
    { name: "蛤仔蚵仔", price: 180, category: "main", subcategory: "湯品" },
    { name: "龍膽石斑魚湯", price: 280, category: "main", subcategory: "湯品" },

    // --- 炸物 ---
    { name: "嫩炸豆腐", price: 80, category: "fried" },
    { name: "脆薯", price: 100, category: "fried" },
    { name: "雞塊", price: 100, category: "fried" },
    { name: "鑫鑫腸(炸)", price: 100, category: "fried" },
    { name: "雞米花", price: 100, category: "fried" },
    { name: "洋蔥圈", price: 100, category: "fried" },
    { name: "唐揚雞", price: 150, category: "fried" },
    { name: "酥炸魷魚", price: 200, category: "fried" },
    { name: "酥炸蚵仔酥", price: 250, category: "fried" },
    { name: "炸物拼盤", price: 400, category: "fried" },

    // --- 厚片 ---
    { name: "花生厚片", price: 80, category: "toast" },
    { name: "奶酥厚片", price: 80, category: "toast" },
    { name: "蒜香厚片", price: 80, category: "toast" },
    { name: "巧克力厚片", price: 80, category: "toast" },
    { name: "巧克力棉花糖厚片", price: 80, category: "toast" },

    // --- 甜點 ---
    { name: "原味巴斯克", price: 120, category: "dessert" },
    { name: "生巧巴斯克", price: 140, category: "dessert" },
    { name: "伯爵巴斯克", price: 140, category: "dessert" },
    { name: "蕉心巴斯克", price: 150, category: "dessert" },
    { name: "開心果巴斯克", price: 180, category: "dessert" },
    { name: "提拉米蘇", price: 180, category: "dessert" },
    { name: "小小龍", price: 260, category: "dessert" },

    // --- 其他 ---
    { name: "檸檬(盤)", price: 50, category: "other" },
    { name: "服務費", price: 100, category: "other" },
    { name: "服務費(隱藏)", price: "自訂", category: "other" },
    { name: "清潔費", price: 300, category: "other" },
    { name: "碎碎平安", price: 500, category: "other" }
];