import {useEffect, useRef, useState} from "react";
import EditableTable, {EditableTablePropsType, EditableTableRefType} from "../../components/EditableTable";
import {getParaValueObj} from "../../request/parameterRequest";
import useTableRequest from "../../components/EditableTable/useTableRequest";
import {Button, Result} from "antd";
import {baseBlogRequest, BlogType} from "../../request/blogRequest";
import {isNull} from "../../utils/check";
import {Nullable} from "../../types/commonTypes";
import {TableConfig} from "../../types/tableConfigType";

function BlogList() {

    /** table配置 */
    const [config, setConfig] = useState<Nullable<TableConfig<BlogType>>>(null)
    /** 获取配置 */
    useEffect(() => {
        getParaValueObj<TableConfig<BlogType>>('blog_list_page_config').then(res => {
            if (res) {
                setConfig(res)
            }
        })
    }, [])
    const tableRef = useRef<EditableTableRefType>(null)
    const {onGetData, onAddRecord, onModifyRecord, onDeleteRecord} = useTableRequest<BlogType, 'id'>(baseBlogRequest)

    const getOperations: EditableTablePropsType<BlogType>['operations'] = (node, record, index) => {
        return <>
            {node}
            <Button>编辑博客</Button>
        </>
    }
    if (!config || isNull(config.columns)) {
        return <Result status={"error"} title={`参数配置中，请稍后`}/>
    }

    return <>
        <EditableTable<BlogType>
            ref={tableRef}
            id={config.id}
            columns={config.columns}
            onGetData={onGetData}
            onAddRecord={onAddRecord}
            onModifyRecord={onModifyRecord}
            onDeleteRecord={onDeleteRecord}
            defaultAddRecord={{}}
            operations={getOperations}
            editModalWidth={config.editModalWidth}
            operationWidth={config.operationWidth}
        />
    </>
}


export default BlogList
