import {post} from "./config";
import {BaseResultType} from "../types/requestTypes";

interface GetJsonSchemaByTypeParamType{
 typeString:string
 name:string
}
/** 获取jsonschema */
export const getJsonSchemaByType = (param:GetJsonSchemaByTypeParamType)=>post<BaseResultType<any>>('/util/compileTypeScript',param)