import {BaseFormItemPropsType} from "../../../../types/commonTypes";
import {Button, Drawer, Input, Space, Switch} from "antd";
import Icon from "../../../Icon";
import {useEffect, useState} from "react";
import {deleteArrayItem, getParsedJsonAsync, getStringifyJson, replaceArrayItem} from "../../../../utils/common";

type ResourceType = {
    name: string,
    url: string,
    module: boolean,
    disabled?: boolean
}

function ResourceEditor({value,onChange}:BaseFormItemPropsType){
    const [visible, setVisible] = useState(false)
    const [resources, setResources] = useState<ResourceType[]>([])

    useEffect(() => {
        if (visible) {
            setResources(getParsedJsonAsync(value, []))
        }
    }, [visible, value])
    useEffect(() => {
        if (!visible) {
            onChange?.(getStringifyJson(resources))
        }
    }, [visible, resources])

    const handleAdd = ()=>{
        setResources([...resources,{
            name:'',
            url:'',
            module:false,
            disabled:false
        }])
    }

    const handleDelete = (index:number)=>{
        setResources(deleteArrayItem(resources,index))
    }

    const handleChange = (index:number,type:keyof ResourceType,value:any)=>{
        setResources(replaceArrayItem(resources,{
            ...resources[index],
            [type]:value
        },index))
    }

    return <>
        <Button onClick={() => setVisible(true)}>编辑</Button>
        <Drawer open={visible} onClose={() => setVisible(false)} width={'80vw'}>
            {resources.map((resource,index)=>{
                return <Space key={index} style={{marginBottom:'10px'}}>
                    <Input value={resource.name} onChange={e=>handleChange(index,'name',e.target.value)}/>
                    <Input value={resource.url} onChange={e=>handleChange(index,'url',e.target.value)}/>
                    <Switch checked={resource.module} checkedChildren={'module'} unCheckedChildren={'plain'} onChange={e=>handleChange(index,'module',e)}/>
                    <Switch checked={resource.disabled} checkedChildren={'禁用'} unCheckedChildren={'可用'} onChange={e=>handleChange(index,'disabled',e)}/>
                    <Icon name={'close'} size={20} onClick={()=>handleDelete(index)}/>
                </Space>
            })}
            <Space style={{width:'100%'}}><Button onClick={handleAdd}>添加</Button></Space>
        </Drawer>
    </>
}

export default ResourceEditor