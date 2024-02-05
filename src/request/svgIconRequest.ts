import {generateBaseRequest} from "./config";
import {ColumnAuthority, ColumnBoolean} from "../types/requestTypes";

/** 页面类型 */
export interface SvgIconType {
    id:number,
    name:string
    description:string
    svgText:string,
    color:string,
    width:string,
    height: string,
    authority:ColumnAuthority,
    userId:number,
    disabled:ColumnBoolean,
    addTime:Date,
    modifyTimestamp:Date
}

export const baseSvgIconRequest= generateBaseRequest<SvgIconType, 'id'>({name:'svgIcon',uniqueKey:'name'})
