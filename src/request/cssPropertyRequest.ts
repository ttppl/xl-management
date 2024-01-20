import {generateBaseRequest} from "./config";

/** 页面类型 */
export interface CssPropertyType {
    id:number,
    name:string,
    description:string,
    type:string,
    valueOptions: string,
    disabled:string,
    addTime:Date,
    modifyTimestamp:Date
}

export const baseCssPropertyRequest= generateBaseRequest<CssPropertyType, 'id'>({name:'cssProperty'})
