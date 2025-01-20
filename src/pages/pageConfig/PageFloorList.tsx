import EditableTable, {EditableTablePropsType} from "../../components/EditableTable";
import {basePageFloorRequest, PageFloorType, PageType} from "../../request/pageRequest";
import useTableRequest from "../../components/EditableTable/useTableRequest";
import {showFailMessage} from "../../utils/message";
import FloorElementList from "./FloorElementList";
import useTableConfig from "../../hooks/useTableConfig";
import FormItem from "antd/es/form/FormItem";
import CssPropertyEditor from "../../components/form/CssPropertyEditor/cssPropertyEditor";
import {useState} from "react";
import {Button, Drawer, Row} from "antd";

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

    const [editing, setEditing] = useState<boolean>(false);
    const [editingRecord, setEditingRecord] = useState<PageFloorType>()


    if(!config||checkConfigIsValid()){
        return checkConfigIsValid() as any
    }

    const getOperations: EditableTablePropsType<PageFloorType>['operations'] = (nodes, record, index) => {
        const opt = [<Button onClick={()=>{
            setEditing(true)
            setEditingRecord(record)
        }}>配置</Button>,...nodes]

        return opt
    }

    const handleClose = ()=> {
        setEditing(false)
        setEditingRecord(undefined)
    }

    return <div>
        <EditableTable<PageFloorType>
            onGetData={onGetData}
            onAddRecord={onAddRecord}
            onModifyRecord={onModifyRecord}
            onDeleteRecord={onDeleteRecord}
            defaultAddRecord={{pageId:page.id,floorOrder:1}}
            operations={getOperations}
            operationWidth={250}
            // expandable={{
            //     expandedRowRender: (record) => {
            //         return <FloorElementList pageFloor={record} page={page}/>
            //     },
            //     defaultExpandedRowKeys: ['0'],
            //     expandRowByClick:true
            // }}
            {...config}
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
                </FormItem>

            }}
        />
        <Drawer visible={editing} title={`元素配置: ${page?.pageDesc} - ${editingRecord?.floorName}`} width={'98vw'} onClose={handleClose}
                footer={<Row justify={"end"}><Button onClick={handleClose}>完成</Button></Row>}
        >
            {editingRecord&&<FloorElementList pageFloor={editingRecord} page={page}/>}
        </Drawer>
    </div>
}


export default PageFloorList
