import EditableTable, {EditableTablePropsType, EditableTableRefType} from "../../components/EditableTable";
import {
    baseFloorElementRequest,
    FloorElementType,
    movePageFloorElement,
    PageFloorType,
    PageType
} from "../../request/pageRequest";
import useTableRequest from "../../components/EditableTable/useTableRequest";
import {showFailMessage} from "../../utils/message";
import useTableConfig from "../../hooks/useTableConfig";
import FormItem from "antd/es/form/FormItem";
import CssPropertyEditor from "../../components/form/CssPropertyEditor/cssPropertyEditor";
import {Button, Form, Select, Space} from "antd";
import Input from "antd/es/input/Input";
import {BlogSelector} from "../blog/BlogList";
import {isNull} from "../../utils/check";
import {CodeRunSelector} from "../CodeRunList";
import {PageSelector} from "./PageList";
import {getParsedJsonAsync} from "../../utils/common";
import {useMemo, useRef, useState} from "react";
import {cloneDeep} from "lodash";
import {queryTableColumnMax} from "../../request/utilRequest";

interface FloorElementListPropsType{
    page:PageType
    pageFloor:PageFloorType
}

function FloorElementList({pageFloor,page}:FloorElementListPropsType) {

    const {config,checkConfigIsValid} = useTableConfig<FloorElementType>({configParaKey:'floorElement_list_page_config'})

    const {onGetData,onAddRecord,onModifyRecord,onDeleteRecord} = useTableRequest<FloorElementType,'id'>({
        ...baseFloorElementRequest,
        getAllList:(params)=>{
            if(!pageFloor.id) {
                showFailMessage("未指定楼层")
                return Promise.reject()
            }
                return baseFloorElementRequest.getAllList({
                    ...params,
                    pageFloorId:pageFloor.id,
                    orderBy:'elementOrder,id'
                })
        }
    })

    const columns = useMemo(()=>{
        const newColumn = cloneDeep(config?.columns)
        const tagColumn = newColumn?.find(col=>col.dataIndex==='tag')
        if(tagColumn){
            tagColumn.options = getParsedJsonAsync<any[]>(pageFloor.tags,[]).map(item=>{
                return {
                    label:item.label,
                    value:item.tag
                }
            })
        }
        return newColumn||[]
    },[config?.columns,pageFloor.tags])

    const [form] = Form.useForm<FloorElementType>()
    const tableRef = useRef<EditableTableRefType>()

    const [selected,setSelected] = useState<number>()
    const [moving,setMoving] = useState('')

    if(!config||checkConfigIsValid()){
        return checkConfigIsValid() as any
    }

    const handleMoveFloorElement = (type:'up'|'down')=>{
        if(!selected){
            showFailMessage('请先选择楼层！')
            return
        }
        setMoving(type)
        movePageFloorElement({
            type,
            floorId:pageFloor.id.toString(),
            elementId:selected?.toString()
        }).then(res=>{
            if(res.success){
                tableRef.current?.refreshData()
            }else {
                showFailMessage(res.msg)
            }
        }).finally(()=>setMoving(''))
    }

    const getHeader:EditableTablePropsType<FloorElementType>['header'] = (nodes)=>{
        return [...nodes,
            <Space>
                <Button disabled={!selected} onClick={()=>handleMoveFloorElement('up')} loading={moving==='up'}>上移</Button>
                <Button disabled={!selected} onClick={()=>handleMoveFloorElement('down')} loading={moving==='down'}>下移</Button>
            </Space>
        ]
    }

    const handleEdit:EditableTablePropsType<FloorElementType>["onEdit"] = (type,form)=>{
        if(type==="add"){
            queryTableColumnMax({
                tableName:'xl_floor_element',
                columnName:'elementOrder',
                filter:`pageFloorId = '${pageFloor.id}'`
            }).then(res=>{
                if(res.success){
                    form?.setFieldValue('elementOrder',(res.data||0)+1)
                }
            })
        }
    }

    return <EditableTable<FloorElementType>
        ref={tableRef}
        onGetData={onGetData}
        onAddRecord={onAddRecord}
        onModifyRecord={onModifyRecord}
        onDeleteRecord={onDeleteRecord}
        defaultAddRecord={{pageFloorId:pageFloor.id,elementOrder:1}}
        {...config}
        header={getHeader}
        rowSelection={{
            type:'checkbox',
            selectedRowKeys:selected?[selected]:[],
            hideSelectAll:true,
            onSelect:(selectedRowKeys, selectedRows, info)=>{
                setSelected(selected===selectedRowKeys.id?undefined:selectedRowKeys.id)
            }
        }}
        columns={columns}
        formNodeConfig={{
            elementStyle: <FormItem shouldUpdate={(prevValues, curValues) => prevValues.elementType !== curValues.elementType}>
                {(form) => {
                    return <FormItem name={'elementStyle'} label={'元素样式'} labelCol={config?.formLabelCol}>
                        <CssPropertyEditor type={['common-element',form.getFieldValue('elementType'),pageFloor.floorType,page.pageStyle]}/>
                    </FormItem>
                }}
            </FormItem>,
            tag:<FormItem name={'tag'} label={'标签'} labelCol={config?.formLabelCol}>
                <Select options={getParsedJsonAsync<any[]>(pageFloor.tags,[]).map(item=>{
                    return {
                        label:item.label,
                        value:item.tag
                    }
                })||[]}/>
            </FormItem>,
            elementValue:<FormItem shouldUpdate={(pre,cur)=>pre.elementValueType!==cur.elementValueType}>
                {(form)=>{
                    if(isNull(form.getFieldValue('elementValueType'))){
                        return <FormItem name={'elementValue'} label={'元素值'} labelCol={config?.formLabelCol}
                                         rules={config?.columns.find(item=>item.dataIndex==='elementValue')?.inputRules}>
                            <span style={{color:'gray'}}>请先选择元素值类型</span>
                        </FormItem>
                    }
                    if(form.getFieldValue('elementValueType')==='blog'){
                        return <FormItem name={'elementValue'} label={'元素值'} labelCol={config?.formLabelCol}
                                         rules={config?.columns.find(item=>item.dataIndex==='elementValue')?.inputRules}>
                            <BlogSelector onSelect={(blog)=>{
                                if(!form.getFieldValue('elementName')) {
                                    form.setFieldsValue({
                                        elementName: blog?.title
                                    })
                                }
                            }}/>
                        </FormItem>
                    }
                    if(form.getFieldValue('elementValueType')==='web'){
                        return <FormItem name={'elementValue'} label={'元素值'} labelCol={config?.formLabelCol}
                                         rules={config?.columns.find(item=>item.dataIndex==='elementValue')?.inputRules}>
                            <CodeRunSelector onSelect={(codeRun)=>{
                                if(!form.getFieldValue('elementName')) {
                                    form.setFieldsValue({
                                        elementName: codeRun?.title
                                    })
                                }
                            }}/>
                        </FormItem>
                    }
                    if(form.getFieldValue('elementValueType')==='page'){
                        return <FormItem name={'elementValue'} label={'元素值'} labelCol={config?.formLabelCol}
                                         rules={config?.columns.find(item=>item.dataIndex==='elementValue')?.inputRules}>
                            <PageSelector onSelect={(page)=>{
                                if(!form.getFieldValue('elementName')) {
                                    form.setFieldsValue({
                                        elementName: page?.pageName
                                    })
                                }
                            }}/>
                        </FormItem>
                    }
                    if(form.getFieldValue('elementValueType')==='empty'){
                        return <FormItem name={'elementValue'} label={'元素值'} labelCol={config?.formLabelCol}>
                            <Input disabled={true}/>
                        </FormItem>
                    }
                    return <FormItem name={'elementValue'} label={'元素值'} labelCol={config?.formLabelCol}
                                     rules={config?.columns.find(item=>item.dataIndex==='elementValue')?.inputRules}>
                        <Input/>
                    </FormItem>
                }}
            </FormItem>
        }}
        form={form}
        onEdit={handleEdit}
        callbacks={{
            onValuesChange:(v)=>{
                if(v.elementValueType){
                    if(v.elementValueType==='empty'){
                        form.setFieldValue('elementValue',' ')
                    }else {
                        form.setFieldValue('elementValue',null)
                    }
                }
            }
        }}
    />
}


export default FloorElementList
