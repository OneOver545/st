/* Демо-данные каталога. Замените на реальную выгрузку из 1С. */
(function () {
  const H = window.SHAUTRADE = window.SHAUTRADE || {};

  H.demo = true;

  H.categories = [
    {
      id: "moyushchie",
      name: "Моющие и чистящие",
      note: "Для полов, стёкол, сантехники и кухни",
      icon: "bottle"
    },
    {
      id: "dezinfekciya",
      name: "Дезинфекция и антисептика",
      note: "Растворы, салфетки, средства для рук",
      icon: "spray"
    },
    {
      id: "stirka",
      name: "Стирка",
      note: "Порошки, гели, кондиционеры",
      icon: "box"
    },
    {
      id: "gigiena",
      name: "Гигиена и бумага",
      note: "Бумага, полотенца, мыло, перчатки",
      icon: "roll"
    },
    {
      id: "profhim",
      name: "Профхимия для клининга",
      note: "Концентраты для ежедневной уборки",
      icon: "canister"
    },
    {
      id: "upakovka",
      name: "Упаковка и расходники",
      note: "Мешки, плёнка, скотч, губки",
      icon: "package"
    },
    {
      id: "hozyaystvo",
      name: "Хозинвентарь",
      note: "Вёдра, швабры, щётки, тележки",
      icon: "bucket"
    }
  ];

  const base = [
    { category: "moyushchie", stock: "in", popular: true },
    { category: "moyushchie", stock: "in", popular: false },
    { category: "moyushchie", stock: "in", popular: false },
    { category: "moyushchie", stock: "order", popular: false },
    { category: "dezinfekciya", stock: "in", popular: true },
    { category: "dezinfekciya", stock: "in", popular: false },
    { category: "dezinfekciya", stock: "order", popular: false },
    { category: "stirka", stock: "in", popular: false },
    { category: "stirka", stock: "in", popular: false },
    { category: "stirka", stock: "in", popular: false },
    { category: "gigiena", stock: "in", popular: true },
    { category: "gigiena", stock: "in", popular: false },
    { category: "gigiena", stock: "in", popular: false },
    { category: "gigiena", stock: "in", popular: true },
    { category: "profhim", stock: "in", popular: false },
    { category: "upakovka", stock: "in", popular: false },
    { category: "upakovka", stock: "order", popular: false },
    { category: "hozyaystvo", stock: "ask", popular: false }
  ];

  H.products = base.map(function (item, index) {
    const number = index + 1;
    return {
      id: "tovar-" + number,
      sku: "ST-" + String(number).padStart(4, "0"),
      name: "Товар " + number,
      brand: "Бренд " + (Math.floor(index / 5) + 1),
      /* Путь к снимку из 1С: img/products/st-0001.jpg.
         Пока строка пустая, на её месте стоит честный фото-слот. */
      photo: "",
      category: item.category,
      purposes: [],
      volume: "1 уп.",
      packaging: "упаковка",
      multiple: 1,
      minOrder: 1,
      price: number * 1000,
      stock: item.stock,
      popular: item.popular,
      description: "ОПИСАНИЕ ТОВАРА " + number + ". ЗАМЕНИТЬ.",
      specs: {
        "Характеристика 1": "Значение 1",
        "Характеристика 2": "Значение 2",
        "Характеристика 3": "Значение 3"
      }
    };
  });
})();
