import {BaseJsonType} from "./utils";
import {useMemo, useState} from "react";
import {isJsonObject, isString} from "../../utils/check";

// @ts-ignore
type BaseType = string | Record<string, BaseType>

type TemplateType = {
    template: BaseType
    tips?:string
    types?:Record<string, BaseType>
}

type TemplateDDLType = string|Record<string, {
    type:BaseJsonType|'array'|'object',
    required:boolean
    //type 为 'array'|'object' 时使用
    subType?:TemplateType
}>

/** 获取模板解释对象 */
const getTemplateDDL = (template:BaseType,required:boolean) => {
    if(isJsonObject(template)){
        const obj:TemplateDDLType = {}
        Object.keys(template).forEach(key=>{
            const val = template[key]
            if(isString(val)) {
                if (val === 'string' || val === 'number' || val === 'boolean') {
                    obj[key.replace('?', '')] = {
                        type: val,
                        required: key.includes('?')
                    }
                }
                if (/\[(.*)\]/g.test(val)) {
                    return {
                        type: 'array',
                        required: key.includes('?')
                    }
                }
            }else {
                return type
            }
        })
        return obj
    }else {
        if(/\[(.*)\]/g.test(template)){
            return {
                type:'array',

                required
            }
        }
    }
}

const UseTemplate = (template:TemplateType) => {
    const templateDDL = useMemo(()=>{
        return getTemplateDDL(template.template)
    },[template])
}

export default UseTemplate