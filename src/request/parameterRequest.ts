import {generateBaseRequest, get} from "./config";
import {Nullable} from "../types/commonTypes";
import {showFailMessage} from "../utils/message";
import {BaseResultType, ColumnBoolean} from "../types/requestTypes";

export interface ParameterType {
    paraKey: string,
    keyDesc: string,
    type: string,
    paraValue: string,
    isPublic:ColumnBoolean
    disabled:ColumnBoolean
    modifyAuthority:'admin'|'user'|'guest'
    paraTemplate:string
    addTime: Date,
    modifyTimestamp: Date
}

export const baseParameterRequest = generateBaseRequest<ParameterType,'paraKey'>({name:'para', key:'key',uniqueKey:"paraKey"})

/** 获取参数值 */
export async function getParasValue<TYPE=Record<string, any>>(...keys: string[]):Promise<TYPE> {
    const res = await get<BaseResultType<TYPE>>('/parameter/keys',{keys})
    return res.data
}

/** 获取参数值对象 */
export async function getParaValueObj<TYPE extends Record<string, any|undefined> =Record<string, any|undefined>>(key: string):Promise<Nullable<TYPE>> {
    const res = await get<BaseResultType<ParameterType>>(`/parameter/key/${key}`)
    if(res.success) {
        try {
            return JSON.parse(res.data?.paraValue) as TYPE
        } catch (e) {
            showFailMessage(`参数[${key}]对象转换失败`)
            return null
        }
    }else {
        showFailMessage(res.msg)
        return null
    }
}
