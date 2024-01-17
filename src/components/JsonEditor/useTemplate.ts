import {BaseJsonType, isJsonDataType} from "./utils";
import {useMemo} from "react";
import {isArray, isJsonObject, isString} from "../../utils/check";
import {BaseJsonDataType, JsonArrayType, JsonObjectType, Nullable} from "../../types/commonTypes";

// @ts-ignore
export type TemplateDDLType = (BaseJsonType | string | Record<string, TemplateDDLType> | [TemplateDDLType])


export type TemplateType = {
    template: TemplateDDLType
    tips?: string
    types?: Record<string, TemplateDDLType>
}


export const getTemplateDefaultValue = (template?: TemplateType["template"], types?: TemplateType["types"]): Nullable<BaseJsonDataType | JsonObjectType | JsonArrayType> => {
    if (isArray(template)) {
        return [getTemplateDefaultValue(template[0],types)]
    }
    if (isJsonObject(template)) {
        const obj: JsonObjectType = {}
        Object.keys(template).map(key => {
            if (!key.endsWith('?')) {
                obj[key] = getTemplateDefaultValue(template[key], types)
            }
        })
        return obj
    }
    if (template === 'string') {
        return ''
    }
    if (template === 'number') {
        return 0
    }
    if (template === 'boolean') {
        return false
    }
    if (types?.[template]) {
        return getTemplateDefaultValue(types[template], types)
    }
    return null
}


const useTemplate = (template?: TemplateType) => {


    const templateDefaultValue = useMemo(() => {
        return getTemplateDefaultValue(template?.template, template?.types)
    }, [template])

    const getSubTemplate = (key?:string)=>{
        let t = null
        if(isArray(template?.template)){
            t = template?.template[0]
        }else{
           t =  template?.template?.[key as string]||template?.template?.[key+'?' as string]
        }
        if(isJsonObject(t)||isArray(t)||t==='string'||t==='boolean'||t==='number'){
            return t
        }
        if(isString(t)){
            return template?.types?.[t]
        }
    }

    const getDefaultValue = (key:string)=>{
        console.log(key,template)
        if(isArray(template?.template)){
            return getTemplateDefaultValue(template?.template[0])
        }
        if(isJsonObject(template?.template)){
            return getTemplateDefaultValue(template?.template[key])||getTemplateDefaultValue(template?.template[key+'?'])
        }
        return null
    }


    return {templateDefaultValue,getSubTemplate,getDefaultValue}

}

export default useTemplate

// import {BaseJsonType, isJsonDataType} from "./utils";
// import {useMemo} from "react";
// import {isArray, isJsonObject, isString} from "../../utils/check";
// import {BaseJsonDataType, JsonArrayType, JsonObjectType, Nullable} from "../../types/commonTypes";
//
// // @ts-ignore
// // export type TemplateDDLType = (BaseJsonType | string | Record<string, TemplateDDLType> | [TemplateDDLType])
//
// export type TemplateDDLType = (string|TemplateDDLType|Record<string, TemplateDDLType>)[]
//
// export type TemplateType = {
//     template: TemplateDDLType
//     tips?: string
//     types?: Record<string, TemplateDDLType>
// }
//
//
// export const getTemplateDefaultValue = (template?: TemplateType["template"], types?: TemplateType["types"]): Nullable<BaseJsonDataType | JsonObjectType | JsonArrayType> => {
//     if(!template){
//         return null
//     }
//     const defaultTemp = template[0]
//     if (isArray(defaultTemp)) {
//         return [getTemplateDefaultValue(defaultTemp,types)]
//     }
//     if (isJsonObject(defaultTemp)) {
//         const obj: JsonObjectType = {}
//         Object.keys(defaultTemp).map(key => {
//             if (!key.endsWith('?')) {
//                 obj[key] = getTemplateDefaultValue(defaultTemp[key], types)
//             }
//         })
//         return obj
//     }
//     if (defaultTemp === 'string') {
//         return ''
//     }
//     if (defaultTemp === 'number') {
//         return 0
//     }
//     if (defaultTemp === 'boolean') {
//         return false
//     }
//     if (types?.[defaultTemp]) {
//         return getTemplateDefaultValue(types[defaultTemp], types)
//     }
//     return null
// }
//
//
// const useTemplate = (template?: TemplateType) => {
//
//     const templateDefaultValue = useMemo(() => {
//         return getTemplateDefaultValue(template?.template, template?.types)
//     }, [template])
//
//     const getSubTemplate = (value:any,key:string|number)=>{
//         if(isArray(value)){
//             const tmps = template?.template.filter(n=>isArray(n)) as any[]
//             return tmps[0]
//         }else {
//             const tmps = template?.template.filter(n=>isJsonObject(n)) as any
//             return [tmps]
//         }
//
//     }
//
//
//
//     return {templateDefaultValue,getSubTemplate}
//
// }
//
// export default useTemplate