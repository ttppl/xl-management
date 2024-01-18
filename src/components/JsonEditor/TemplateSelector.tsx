import {BaseFormItemPropsType, SelectOptionType} from "../../types/commonTypes";
import {Select} from "antd";
import {useEffect, useMemo, useState} from "react";
import {baseTemplateRequest} from "../../request/templateRequest";

function TemplateSelector({value,onChange}:BaseFormItemPropsType){

    const [localValue,setLocalValue] = useState('')

    const realValue = useMemo(()=>{
        return value||localValue
    },[value,localValue])

    const handleChange = (v:string)=>{
        setLocalValue(value)
        onChange?.(v)
    }

    const [templateList,setTemplateList] = useState<SelectOptionType[]>([])

    const getTemplateList = (key:string)=>{
        baseTemplateRequest.getList({key,page:1,pageSize:10}).then(res=>{
            if(res.success){
                setTemplateList(res.data.map(item=>{
                    return {
                        label:item.description,
                        value:item.name
                    }
                }))
            }
        })
    }

    useEffect(()=>{
        getTemplateList('')
    },[])

    return <Select placeholder={'请选择模板'} options={templateList} showSearch
                   value={realValue}
                   allowClear
                   filterOption={false}
                   dropdownMatchSelectWidth={false}
                   onChange={handleChange}
                   onSearch={(e)=>getTemplateList(e)}/>
}
export default TemplateSelector