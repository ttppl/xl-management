import {baseTemplateRequest, TemplateType} from "../request/templateRequest";
import EditableTable, {EditableTablePropsType} from "../components/EditableTable";
import useTableRequest from "../components/EditableTable/useTableRequest";
import useTableConfig from "../hooks/useTableConfig";
import {Form, Select} from "antd";
import FormItemJsonEditorMini from "../components/JsonEditorMini/FormItemJsonEditorMini";
import CodeEditor from "../components/codeEditor";
import FormItemCodeEditor from "../components/codeEditor/FormItemCodeEditor";
import {BaseFormItemPropsType, SelectOptionType} from "../types/commonTypes";
import {useEffect, useMemo, useState} from "react";


function TemplateList({operations, header, ...props}: Partial<EditableTablePropsType<TemplateType>>) {

    /** table配置 */
    const {config,checkConfigIsValid} = useTableConfig<TemplateType>({configParaKey:'template_page_config'})

    const {onGetData, onAddRecord, onModifyRecord, onDeleteRecord} = useTableRequest<TemplateType, 'id'>(baseTemplateRequest)


    if(!config||checkConfigIsValid()){
        return checkConfigIsValid() as any
    }

    return <>
        <EditableTable<TemplateType>
            onGetData={onGetData}
            onAddRecord={onAddRecord}
            onModifyRecord={onModifyRecord}
            onDeleteRecord={onDeleteRecord}
            defaultAddRecord={{}}
            formNodeConfig={{
                template:<Form.Item name={'template'} label={'json模板'}>
                    <FormItemCodeEditor/>
                </Form.Item>
            }}
            {...config}
            {...props}
        />
    </>
}


export default TemplateList



export function TemplateSelector({value,onChange}:BaseFormItemPropsType){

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