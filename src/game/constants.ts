// src/game/constants.ts
export type SlotKey = 'slot1' | 'slot2';

export type ProductID =
  | 'flare_up_wash_prod'
  | 'dermcare_wash_prod'
  | 'flare_up_cream_prod'
  | 'dermacre_sting_prod'
  | 'dermcare_cream_prod';

export type ItemInstance = {
  id: string;     // unique per instance (e.g. 'dermacre_1')
  pid: ProductID; // canonical
  img: string;
  home: number;   // left grid home index (0..4)
};

export type Dropped = ItemInstance | null;

export const MIME = 'application/x-qv-product';

export type PatientKey = 'sara' | 'fares' | 'amira';

export const CASES: Array<{
  key: PatientKey;
  name: string;
  case: string;
  result_correct: string;
  result_wrong:string
  correct: [ProductID, ProductID];
}> = [
  {
    key: 'sara',
    name: 'Sara',
    case: 'sara_case',
    result_correct: 'sara_correct',
    result_wrong:'sara_wrong',
    
    correct: ['dermcare_wash_prod', 'dermcare_cream_prod'],
  },
  {
    key: 'fares',
    name: 'Fares',
    case: 'fares_case',
    result_correct: 'fares_correct',
    result_wrong:'fares_wrong',
    correct: ['dermcare_wash_prod', 'dermacre_sting_prod'],
  },
  {
    key: 'amira',
    name: 'Amira',
    case: 'amira_case',
    result_correct: 'amira_correct',
    result_wrong:'amira_wrong',
    correct: ['flare_up_wash_prod', 'flare_up_cream_prod'],
  },
];
