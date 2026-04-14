export enum LegumesType {
    PEANUTS = 'PEANUTS',
    CHICKPEAS = 'CHICKPEAS',
    LENTILS = 'LENTILS',
    LUPINS = 'LUPINS',
}

export interface LegumesModel {
    id: number | null;
    name: string;
    description: string;
    price: number;
    legumeType: LegumesType;
}