import EditableTable, {EditableTablePropsType, EditableTableRefType} from "../../components/EditableTable";
import {basePageFloorRequest, movePageFloor, PageFloorType, PageType} from "../../request/pageRequest";
import useTableRequest from "../../components/EditableTable/useTableRequest";
import {showFailMessage} from "../../utils/message";
import FloorElementList from "./FloorElementList";
import useTableConfig from "../../hooks/useTableConfig";
import FormItem from "antd/es/form/FormItem";
import CssPropertyEditor from "../../components/form/CssPropertyEditor/cssPropertyEditor";
import {useRef, useState} from "react";
import {Button, Drawer, Row, Space} from "antd";
import {queryTableColumnMax} from "../../request/utilRequest";

interface PageFloorListPropsType {
    page: PageType
}

function PageFloorList({page}: PageFloorListPropsType) {

    const {config, checkConfigIsValid} = useTableConfig<PageFloorType>({configParaKey: 'pageFloor_list_page_config'})


    const {onGetData, onAddRecord, onModifyRecord, onDeleteRecord} = useTableRequest<PageFloorType, 'id'>({
        ...basePageFloorRequest,
        getAllList: (params) => {
            if (!page.id) {
                showFailMessage("未指定页面")
                return Promise.reject()
            }
            return basePageFloorRequest.getAllList({
                ...params,
                pageId:page.id,
                orderBy:'floorOrder,id'
            })
        }
    })

    const tableRef = useRef<EditableTableRefType>()

    const [editing, setEditing] = useState<boolean>(false);
    const [editingRecord, setEditingRecord] = useState<PageFloorType>()

    const [selected,setSelected] = useState<number>()
    const [moving,setMoving] = useState('')

    if(!config||checkConfigIsValid()){
        return checkConfigIsValid() as any
    }

    const handleMoveFloor = (type:'up'|'down')=>{
        if(!selected){
            showFailMessage('请先选择楼层！')
            return
        }
        setMoving(type)
        movePageFloor({
            type,
            pageId:page.id.toString(),
            floorId:selected?.toString()
        }).then(res=>{
            if(res.success){
                tableRef.current?.refreshData()
            }
        }).finally(()=>setMoving(''))
    }

    const getHeader:EditableTablePropsType<PageFloorType>['header'] = (nodes)=>{
        return [...nodes,
            <Space>
                <Button disabled={!selected} onClick={()=>handleMoveFloor('up')} loading={moving==='up'}>上移</Button>
                <Button disabled={!selected} onClick={()=>handleMoveFloor('down')} loading={moving==='down'}>下移</Button>
            </Space>
        ]
    }

    const getOperations: EditableTablePropsType<PageFloorType>['operations'] = (nodes, record, index) => {
        const opt = [
        //     <Row>
        //     <Col span={24}>
        //         <Icon name={'up'} size={16}/>
        //     </Col>
        //     <Col span={24}>
        //         <Icon name={'down'} size={16}/>
        //     </Col>
        // </Row>,
            <Button onClick={()=>{
            setEditing(true)
            setEditingRecord(record)
        }}>配置</Button>,...nodes]

        return opt
    }

    const handleClose = ()=> {
        setEditing(false)
        setEditingRecord(undefined)
    }

    const handleEdit:EditableTablePropsType<PageFloorType>["onEdit"] = (type,form)=>{
        if(type==="add"){
            queryTableColumnMax({
                tableName:'xl_page_floor',
                columnName:'floorOrder',
                filter:`pageId = '${page.id}'`
            }).then(res=>{
                if(res.success){
                    form?.setFieldValue('floorOrder',(res.data||0)+1)
                }
            })
        }
    }

    return <div>
        <EditableTable<PageFloorType>
            ref={tableRef}
            onGetData={onGetData}
            onAddRecord={onAddRecord}
            onModifyRecord={onModifyRecord}
            onDeleteRecord={onDeleteRecord}
            defaultAddRecord={{pageId:page.id,floorOrder:1}}
            operations={getOperations}
            operationWidth={240}
            // expandable={{
            //     expandedRowRender: (record) => {
            //         return <FloorElementList pageFloor={record} page={page}/>
            //     },
            //     defaultExpandedRowKeys: ['0'],
            //     expandRowByClick:true
            // }}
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
            formNodeConfig={{
                floorStyle: <FormItem shouldUpdate={(prevValues, curValues) => prevValues.floorType !== curValues.floorType}>
                    {(form) => {
                        return <FormItem name={'floorStyle'} label={'楼层样式'} labelCol={config?.formLabelCol}>
                            <CssPropertyEditor type={['common-floor',form.getFieldValue('floorType'),page.pageStyle]}/>
                        </FormItem>
                    }}
                </FormItem>,
                elementStyle: <FormItem name={'elementStyle'} label={'元素样式'} labelCol={config?.formLabelCol}>
                    <CssPropertyEditor type={['common-element']}/>
                </FormItem>,
                // floorOrder: <FormItem name={'floorOrder'} label={'楼层顺序'} labelCol={config?.formLabelCol}>
                //     <PageOrderSelector type={'floor'}/>
                // </FormItem>

            }}
            onEdit={handleEdit}
        />
        <Drawer visible={editing} title={`元素配置: ${page?.pageDesc} - ${editingRecord?.floorName}`} width={'98vw'} onClose={handleClose}
                footer={<Row justify={"end"}><Button onClick={handleClose}>完成</Button></Row>}
        >
            {editingRecord&&<FloorElementList pageFloor={editingRecord} page={page}/>}
        </Drawer>
    </div>
}


export default PageFloorList
