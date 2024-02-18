import {generateBaseRequest} from "./config";
import {ColumnBoolean} from "../types/requestTypes";

/** 页面类型 */
export interface CommandType {
    id:number,
    name:string,
    command:string,
    description:string
    sortOrder:number,
    basePath:string,
    disabled: ColumnBoolean,
    parentId:number,
    userId:number,
    addTime:Date,
    modifyTimestamp:Date
    children?:CommandType[]
}

export const baseCommandRequest= generateBaseRequest<CommandType, 'id'>({name:'Command'})
