import {generateBaseRequest} from "./config";
import {ColumnAuthority, ColumnBoolean} from "../types/requestTypes";
import {SelectOptionType} from "../types/commonTypes";
import {DynamicInputType} from "../components/EditableTable/DynamicInputElement";

/** api数据库类型 */
export interface ApiType {
    id:number,
    apiName:string
    requestPath:string,
    requestMethod:string,
    requestParams:string,
    returnParams: string,
    defaultParams:string,
    exampleReturnParams:string,
    contentType:string,
    authority:ColumnAuthority,
    userId:number,
    disabled:ColumnBoolean,
    addTime:Date,
    modifyTimestamp:Date
}

export interface ApiRequestParamItemType{
    "label": string,
    "options": SelectOptionType[],
    "required": boolean,
    "type": DynamicInputType
}

/** api对象类型 */
export interface ApiObjType {
    id:number,
    apiName:string
    requestPath:string,
    requestMethod:string,
    requestParams:{
        "query"?: Record<string, ApiRequestParamItemType>
        "param"?: Record<string, ApiRequestParamItemType>
        "body"?: Record<string, ApiRequestParamItemType>
    },
    returnParams: string,
    defaultParams:string,
    exampleReturnParams:string,
    contentType:string,
    authority:ColumnAuthority,
    userId:number,
    disabled:ColumnBoolean,
    addTime:Date,
    modifyTimestamp:Date
}

export const baseApiRequest= generateBaseRequest<ApiType, 'id'>({name:'api',uniqueKey:'apiName'})
