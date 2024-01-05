import {BaseJsonType} from "./utils";
import {useMemo} from "react";
import {isArray, isJsonObject} from "../../utils/check";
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


    return {templateDefaultValue}

}

export default useTemplate