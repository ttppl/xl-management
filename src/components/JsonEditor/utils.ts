import {BaseJsonDataType, JsonArrayType, JsonObjectType, Nullable} from "../../types/commonTypes";
import {isArray, isBoolean, isJsonObject, isNumber, isString} from "../../utils/check";

export type BaseJsonType = "string" | "number" | "boolean"

export interface JsonDDLType {
    id?: string|number
    key?: string | number,
    type: BaseJsonType | 'array' | 'object' | 'unknown',
    value?: Nullable<BaseJsonDataType | JsonObjectType | JsonArrayType>
    children?: JsonDDLType[]
}


/** 解析json对象 */
export const describeJsonObject = (value: Nullable<BaseJsonDataType | JsonObjectType | JsonArrayType>): JsonDDLType => {
    if (isArray(value)) {
        return {
            type: "array",
            children: value.map((item, index) => {
                return {
                    id:JSON.stringify(item),
                    key: index,
                    ...describeJsonObject(item)
                }
            })
        }
    }
    if (isJsonObject(value)) {
        return {
            type: "object",
            children: Object.keys(value).map((key) => {
                return {
                    id: key,
                    key,
                    ...describeJsonObject(value[key])
                }
            })
        }
    }
    if (isString(value)) {
        return {
            type: "string",
            value: value
        }
    }
    if (isNumber(value)) {
        return {
            type: "number",
            value: value
        }
    }
    if (isBoolean(value)) {
        return {
            type: "boolean",
            value: value
        }
    }
    return {
        type: 'unknown',
        value: value
    }
}
/** 根据json解释语言生成json对象 */
export const generateJsonObject = (ddl: JsonDDLType) => {
    if (ddl.type === 'string' || ddl.type === 'number' || ddl.type === 'boolean') {
        return ddl.value
    }
    if (ddl.type === "object" || ddl.type === "array") {
        const obj: any = ddl.type === "object" ? {} : []
        ddl.children?.forEach((item, index) => {
            obj[ddl.type === "object" ? (item.key || index) : index] = generateJsonObject(item)
        })
        return obj
    }
}
/** 判断是否为json数据类型 */
export const isJsonDataType = (value: any) => {
    return isString(value) || isBoolean(value) || isNumber(value) || isJsonObject(value) || isArray(value)
}