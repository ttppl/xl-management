import EditableTable from "../../components/EditableTable";
import {basePageFloorRequest, PageFloorType, PageType} from "../../request/pageRequest";
import useTableRequest from "../../components/EditableTable/useTableRequest";
import {showFailMessage} from "../../utils/message";
import FloorElementList from "./FloorElementList";
import useTableConfig from "../../hooks/useTableConfig";
import FormItem from "antd/es/form/FormItem";
import CssPropertyEditor from "../../components/form/CssPropertyEditor/cssPropertyEditor";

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

    if (!config || checkConfigIsValid()) {
        return checkConfigIsValid() as any
    }

    return <EditableTable<PageFloorType>
        onGetData={onGetData}
        onAddRecord={onAddRecord}
        onModifyRecord={onModifyRecord}
        onDeleteRecord={onDeleteRecord}
        defaultAddRecord={{pageId:page.id,floorOrder:1}}
        expandable={{
            expandedRowRender: (record) => {
                return <FloorElementList pageFloor={record} page={page}/>
            },
            defaultExpandedRowKeys: ['0'],
            expandRowByClick:true
        }}
        {...config}
        formNodeConfig={{
            floorStyle: <FormItem shouldUpdate={(prevValues, curValues) => prevValues.floorType !== curValues.floorType}>
                {(form) => {
                    return <FormItem name={'floorStyle'} label={'楼层样式'} labelCol={config?.formLabelCol}>
                        <CssPropertyEditor type={['common-floor','common-element',form.getFieldValue('floorType'),page.pageStyle]}/>
                    </FormItem>
                }}
            </FormItem>
        }}
    />
}


export default PageFloorList
