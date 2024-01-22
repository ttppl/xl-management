import {generateBaseRequest} from "./config";
import {ColumnBoolean} from "../types/requestTypes";
import {getParsedJsonAsync} from "../utils/common";
import {OptionsType} from "../types/commonTypes";

/** 页面类型 */
export interface SelectOptionType {
    id:number,
    name:string,
    description:string,
    type: string,
    disabled:ColumnBoolean,
    isPublic:ColumnBoolean,
    options:string,
    userId:string,
    addTime:Date,
    modifyTimestamp:Date
}

export const baseSelectOptionRequest= generateBaseRequest<SelectOptionType, 'id'>({name:'selectOption',uniqueKey:'name'})

export const getSelectOptionsByName = async (name:string)=>{
    const res =  await baseSelectOptionRequest.getByUniqueKey(name)
    if(res.success){
        return getParsedJsonAsync<OptionsType[]>(res.data.options,[])
    }
    return [] as OptionsType[]
}
