import {get, post} from "./config";
import {BaseResultType} from "../types/requestTypes";

interface GetJsonSchemaByTypeParamType{
 typeString:string
 name:string
}
/** 获取jsonschema */
export const getJsonSchemaByType = (param:GetJsonSchemaByTypeParamType)=>post<BaseResultType<any>>('/util/compileTypeScript',param)

interface Router_QueryTableColumnMaxQueryType{
 /** 表名 */
 tableName:string
 /** 列名 */
 columnName:string
 /** 查询条件 */
 filter?:string
}

export const queryTableColumnMax = (param:Router_QueryTableColumnMaxQueryType)=>{
 return get<BaseResultType<any>>('/db/queryTableColumnMax',param)
}