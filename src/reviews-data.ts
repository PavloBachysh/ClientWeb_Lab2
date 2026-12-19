import type { Review } from "./types/review.js";

export const reviews: readonly Review[] = [
  {
    id: "r1",
    itemId: "m1",
    author: "Олена",
    rating: 5,
    comment: "Дуже смішна комедія, переглядала кілька разів.",
    createdAt: "2026-12-02",
  },
  {
    id: "r2",
    itemId: "m1",
    author: "Максим",
    rating: 4,
    comment: "Класика жанру, хоча місцями жарти трохи прості.",
    createdAt: "2026-12-05",
  },
  {
    id: "r3",
    itemId: "m2",
    author: "Ірина",
    rating: 5,
    comment: "Неймовірна музика та візуальна частина, дуже емоційний фільм.",
    createdAt: "2026-12-03",
  },
  {
    id: "r4",
    itemId: "m2",
    author: "Андрій",
    rating: 4,
    comment: "Сюжет складний, але дивитися цікаво до самого кінця.",
    createdAt: "2026-12-07",
  },
  {
    id: "r5",
    itemId: "m14",
    author: "Софія",
    rating: 5,
    comment: "Атмосферний серіал із чудовими героями.",
    createdAt: "2026-12-10",
  },
  {
    id: "r6",
    itemId: "m14",
    author: "Дмитро",
    rating: 3,
    comment: "Перший сезон сподобався більше за другий.",
    createdAt: "2026-12-12",
  },
];