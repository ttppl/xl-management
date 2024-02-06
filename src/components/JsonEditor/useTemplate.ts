import {BaseJsonType} from "./utils";
import {useMemo} from "react";
import {isArray, isJsonObject, isString} from "../../utils/check";
import {BaseJsonDataType, JsonArrayType, JsonObjectType, Nullable} from "../../types/commonTypes";

// @ts-ignore
export type TemplateDDLType = (BaseJsonType | string | Record<string, TemplateDDLType> | [TemplateDDLType])


export type TemplateType = {
    template: TemplateDDLType
    templateDesc?: TemplateDDLType
    types?: Record<string, TemplateDDLType>
    typesDesc?: Record<string, TemplateDDLType>
}


export const getTemplateDefaultValue = (template?: TemplateType["template"], types?: TemplateType["types"]): Nullable<BaseJsonDataType | JsonObjectType | JsonArrayType> => {

    if (isArray(template)) {
        return [getTemplateDefaultValue(template[0], types)]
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

    const getSubTemplate = (key?: string):TemplateType|undefined => {
        let t: TemplateType | null = null
        if (isArray(template?.template)) {
            t = {
                template: template?.template[0],
                templateDesc: template?.templateDesc?.[0],
                types: template?.types,
                typesDesc: template?.typesDesc
            }
        } else {
            let subT = template?.template?.[key as string] || template?.template?.[key + '?' as string]
            if(!subT){
                subT = template?.template?.[""]
            }
            t = {
                template: subT,
                templateDesc: (isArray(subT)||isJsonObject(subT))?
                    (template?.templateDesc?.[`$${key}`] || template?.templateDesc?.[`$${key}?`]||template?.templateDesc?.[""]):
                    (template?.templateDesc?.[key as string] || template?.templateDesc?.[key + '?' as string]),
                types: template?.types,
                typesDesc: template?.typesDesc
            }
        }
        if (isJsonObject(t?.template) || isArray(t?.template) || t?.template === 'string' || t.template === 'boolean' || t.template === 'number') {
            return t
        }
        if (isString(t.template)) {
            return {
                template: template?.types?.[t.template],
                templateDesc: template?.typesDesc?.[t.template],
                types: template?.types,
                typesDesc: template?.typesDesc
            }
        }
    }

    const getDefaultValue = (key: string) => {
        if (isArray(template?.template)) {
            return getTemplateDefaultValue(template?.template[0], template?.types)
        }
        if (isJsonObject(template?.template)) {
            return getTemplateDefaultValue(template?.template[key], template?.types) || getTemplateDefaultValue(template?.template[key + '?'], template?.types)
        }
        return null
    }


    return {templateDefaultValue, getSubTemplate, getDefaultValue}

}

export default useTemplate
