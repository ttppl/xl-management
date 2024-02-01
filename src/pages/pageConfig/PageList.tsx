import EditableTable from "../../components/EditableTable";
import {basePageRequest, PageType} from "../../request/pageRequest";
import useTableRequest from "../../components/EditableTable/useTableRequest";
import PageFloorList from "./PageFloorList";
import useTableConfig from "../../hooks/useTableConfig";
import FormItem from "antd/es/form/FormItem";
import CssPropertyEditor from "../../components/form/CssPropertyEditor";

function PageList() {

    const {config,checkConfigIsValid} = useTableConfig<PageType>({configParaKey:'page_list_page_config'})


    const {onGetData,onAddRecord,onModifyRecord,onDeleteRecord} = useTableRequest<PageType,'id'>(basePageRequest)

    if(!config||checkConfigIsValid()){
        return checkConfigIsValid() as any
    }

    return <EditableTable<PageType>
        onGetData={onGetData}
        onAddRecord={onAddRecord}
        onModifyRecord={onModifyRecord}
        onDeleteRecord={onDeleteRecord}
        defaultAddRecord={{disabled:'N'}}
        expandable={{expandedRowRender:(record)=>{
                return <PageFloorList page={record}/>
            },defaultExpandedRowKeys:['0']
        }}
        {...config}
        formNodeConfig={{
            pageStyle: <FormItem shouldUpdate={(prevValues, curValues) => prevValues.pageType !== curValues.pageType}>
                {(form) => {
                    return <FormItem name={'pageStyle'} label={'页面样式'} labelCol={config?.formLabelCol}>
                        <CssPropertyEditor type={form.getFieldValue('pageType')}/>
                    </FormItem>
                }}
            </FormItem>
        }}
    />
}


export default PageList
