import {BaseFormItemPropsType} from "../../types/commonTypes";
import {useEffect, useState} from "react";
import {getParsedJsonAsync, getStringifyJson} from "../../utils/common";
import {isArray, isNil, isNull, isObject} from "lodash";

export type JsonModelType = {
    type:'string'|'number'|'boolean'|'object'|'array'|'null'
    value?:any
    collapseKey?:string|string[]
    items?:({key?:string }&JsonModelType)[]
}

const getJsonModel = (json:any):JsonModelType=>{
    const model:JsonModelType = {
        type:isArray(json)?'array':(isNil(json)?'null':typeof json as JsonModelType['type']),
    }
    if(isArray(json)){
        model.items = json.map(item=>{
            return getJsonModel(item)
        })
    }else if(isObject(json)){
        model.items = Object.entries(json).map(([key,value])=>{
            return {
                key,
                ...getJsonModel(value)
            }
        })
    }else {
        model.value = json
    }

    return model
}

const getJsonByModel = (model:JsonModelType):any=>{
    if(model.type==='array'){
        return model.items?.map(item=>getJsonByModel(item))||[]
    }
    if(model.type==='object'){
        return model.items?.reduce((total,cur)=>{
            if(!isNil(cur.key)) {
                total[cur.key] = getJsonByModel(cur)
            }
            return total
        },{} as any)||{}
    }
    return model.value
}


interface UseJsonEditorPropsType extends BaseFormItemPropsType<string>{
    template?:string
}

function useJsonEditor({value,onChange,template}:UseJsonEditorPropsType){
    const [model,setModel] = useState<JsonModelType>({type:"null",value:''})

    useEffect(()=>{
        const json = getParsedJsonAsync<any>(value,value)
        setModel(getJsonModel(json))
        if(template) {
            // const jsonSchema = generateSchema(template, 'Main')
            // setSchema(jsonSchema)
        }

    },[template,value])

    const expandAll = ()=>{
        const expand  =(m:JsonModelType)=>{
            if(m.type==="object"||m.type==="array"){
                m.collapseKey = m.type
                m.items = m.items?.map(expand)
            }
            return m
        }
        setModel(expand({...model}))
    }

    const collapseAll = ()=>{
        const collapse  =(m:JsonModelType)=>{
            if(m.type==="object"||m.type==="array"){
                m.collapseKey = ''
                m.items = m.items?.map(collapse)
            }
            return m
        }
        setModel(collapse({...model}))
    }

    useEffect(() => {
        if(onChange){
            onChange(getStringifyJson(getJsonByModel(model)))
        }
    }, [onChange,model]);

    return {model,setModel,expandAll,collapseAll,getJsonByModel,getJsonModel}
}

export default useJsonEditor