import {JSONSchema4} from "json-schema";
import {JsonModelType} from "./useJsonEditor";
import {get, isArray} from "lodash";

const getRefSchema = (ref:string,mainSchema?:JSONSchema4)=>{
    return get(mainSchema,ref.split('/').slice(1))
}

export const getDefaultModelBySchema = (schema?:JSONSchema4,mainSchema?:JSONSchema4):JsonModelType|undefined=>{
    if(schema) {
        if(schema.$ref){
            return getDefaultModelBySchema({
                ...getRefSchema(schema.$ref,mainSchema)
            },mainSchema)
        }
        const model:JsonModelType = {
            type:isArray(schema.type)?schema.type[0]:schema.type as any,
        }
        if(model.type===undefined){
            return undefined
        }
        if(model.type==='object'&&isArray(schema.required)){
            model.items = schema.required.map(key=>{
                return {
                    key,
                    ...getDefaultModelBySchema(schema.properties?.[key],mainSchema)
                }
            }) as any
        }
        if(model.type==='array'){
            model.items = [getDefaultModelBySchema(isArray(schema.items)?schema.items[0]:schema.items,mainSchema)].filter(n=>n) as any
        }
        if(model.type==='string'){
            model.value = schema.enum?.[0]||''
        }
        if(model.type==='number'){
            model.value = schema.enum?.[0]||0
        }
        if(model.type==='boolean'){
            model.value = schema.enum?.[0]||false
        }
        return model
    }
}