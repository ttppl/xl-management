import {BaseFormItemPropsType} from "../../../../types/commonTypes";
import {Button, Drawer, Input, Space, Switch} from "antd";
import Icon from "../../../Icon";
import {useEffect, useState} from "react";
import {deleteArrayItem, getParsedJsonAsync, getStringifyJson} from "../../../../utils/common";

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

    return <>
        <Button onClick={() => setVisible(true)}>编辑</Button>
        <Drawer open={visible} onClose={() => setVisible(false)} width={'80vw'}>
            {resources.map((resource,index)=>{
                return <Space key={index} style={{marginBottom:'10px'}}>
                    <Input value={resource.name}/>
                    <Input value={resource.url}/>
                    <Switch checked={resource.module} checkedChildren={'module'} unCheckedChildren={'plain'}/>
                    <Switch checked={resource.disabled} checkedChildren={'禁用'} unCheckedChildren={'可用'}/>
                    <Icon name={'close'} size={20} onClick={()=>handleDelete(index)}/>
                </Space>
            })}
            <Space style={{width:'100%'}}><Button onClick={handleAdd}>添加</Button></Space>
        </Drawer>
    </>
}

export default ResourceEditor