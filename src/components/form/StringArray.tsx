import {useMemo, useState} from "react";
import {isArray, isString} from "lodash";
import {Button, Col, Drawer, Input, Row} from "antd";
import {BaseFormItemPropsType} from "../../types/commonTypes";
import Icon from "../Icon";
import {deleteArrayItem, replaceArrayItem} from "../../utils/common";
import Flex from "../Flex";

interface Props{
    mode?:'default'|'drawer'
}

function StringArray({value, onChange, mode='default'}: Props & BaseFormItemPropsType<string>) {
    const model = useMemo<string[]|undefined>(() => {
        if (isString(value)) {
            return value?.split(',') || []
        }
        return value
    }, [value])
    const [modalVisible, setModalVisible] = useState(false)

    const handleChange = (value:any) => {
        onChange?.(isArray(value) ? value.join(',') : value)
    }

    const handleDelete = (index:number)=>{
        onChange?.(deleteArrayItem(model||[],index).join(',')||null as any)
    }

    const handleAdd  =()=>{
        onChange?.([...(model||[]),''].join(','))
    }

    const formNode = <>
        <Row align={'middle'} gutter={[10,10]} wrap={true}>
            {model?.map((v:string,index)=><Col>
                <Row wrap={false} align={"middle"} gutter={8}>
                    <Col><Input value={v} onChange={(e)=>handleChange(replaceArrayItem(model,e.target.value,index))}/></Col>
                    <Icon name={'close'} size={16} onClick={()=>handleDelete(index)}/>
                </Row>
            </Col>)}
        </Row>
        <Flex justify={"center"} align={"center"} style={{marginTop:(model||[])?.length>0?'10px':undefined}}>
            <Flex flexGap={[10,0]}>
                <Button onClick={handleAdd}>新增</Button>
                <Button onClick={()=>onChange?.(null as any)}>清空</Button>
            </Flex>
        </Flex>
    </>

    if(mode==='drawer'){
        return <>
            <Flex align={"center"} wrap={'wrap'} flexGap={[12,0]}>
                <span style={{wordBreak:'break-all'}}>{value}</span>
                <Button onClick={()=>setModalVisible(true)}>编辑</Button>
            </Flex>
            <Drawer title={'编辑'} width={'72vw'} open={modalVisible} onClose={()=>setModalVisible(false)} footer={null}>
                {formNode}
            </Drawer>
        </>
    }

    return formNode
}

export default StringArray