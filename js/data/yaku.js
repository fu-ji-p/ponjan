const YAKU_LIST = [
  {
    id: "iro",
    name: "色あがり",
    description: "同じ色の背景が3組のあがり",
    dealerPoints: 20,
    childPoints: 10,
    difficulty: 1
  },
  {
    id: "ni_ko_ichi",
    name: "2こ1にあがり",
    description: "同じ色の背景が2組と、同じ色の背景が1組のあがり（計9枚）",
    dealerPoints: 40,
    childPoints: 20,
    difficulty: 2
  },
  {
    id: "suji",
    name: "数字あがり",
    description: "同じ数字が3個ずつ、3種類のあがり",
    dealerPoints: 60,
    childPoints: 30,
    difficulty: 3
  },
  {
    id: "suji_jun",
    name: "数字順あがり",
    description: "①から⑨までの番号を1個ずつそろえたあがり",
    dealerPoints: 100,
    childPoints: 50,
    difficulty: 4
  },
  {
    id: "zenbu_onaji",
    name: "全部同じ数字あがり",
    description: "同じ番号を9個そろえたあがり",
    dealerPoints: 120,
    childPoints: 60,
    difficulty: 5
  },
  {
    id: "miracle",
    name: "ミラクルあがり",
    description: "ハム・レックス・スリンキーの3匹を全てそろえたあがり",
    dealerPoints: 160,
    childPoints: 80,
    difficulty: 6
  }
];

const SPECIAL_BONUS = {
  bikkuri_reach: {
    id: "bikkuri_reach",
    name: "びっくりリーチ",
    description: "パイが配られた時点で、リーチになっている場合",
    bonusPoints: 50
  },
  reach_ippatsu: {
    id: "reach_ippatsu",
    name: "リーチ一発",
    description: "リーチして次の1周以内にあがれた場合",
    bonusPoints: 50
  }
};
