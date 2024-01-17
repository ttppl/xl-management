import {ReactNode, useState} from "react";
import EditableTable, {EditableTableColumnType, EditableTableOptionsType} from "../components/EditableTable";
import {basePageConfigRequest, PageConfigType} from "../request/pageConfigRequest";
import useTableRequest from "../components/EditableTable/useTableRequest";
import {DynamicInputType} from "../components/EditableTable/DynamicInputElement";
import {Rule} from "rc-field-form/lib/interface";
import {ColProps, ColSize} from "antd/lib/grid/col";

function PageConfigList() {

    /** table列 */
    const [columns] = useState<EditableTableColumnType<PageConfigType>[]>([
        {
            "title": "ID",
            "dataIndex": "id",
            "width": "4rem",
            editable: false,
            inputProps: {
                disabled: true
            }
        },
        {
            "title": "名称",
            "dataIndex": "name",
            "width": "12rem",
            "editable": true,
            "inputRules": [
                {
                    "required": true,
                    "message": "名称不能为空！"
                }
            ]
        },
        {
            "title": "描述",
            "dataIndex": "description",
            "width": "12rem",
            editable: true
        },
        {
            "title": "类型",
            "dataIndex": "type",
            "width": "10rem",
            "editable": true,
            inputType: "select",
            options: [{label: '管理后台列表页', value: 'managementTableList'}],
            filters: [{text: '管理后台列表页', value: 'managementTableList'}],
            "ellipsis": true
        },
        {
            "title": "列配置",
            "dataIndex": "columns",
            "width": "5rem",
            "editable": true,
            inputType: 'jsonEditor',
            inputProps: {
                width: '70vw',
                template: {
                    template: [{
                        title: 'string',
                        width: 'string',
                        dataIndex: 'string',
                        'editable?': 'boolean',
                        'inputType?': 'string',
                        'inputRules?': {'message?': 'string'},
                        'inputProps?': {},
                        'ellipsis?': 'boolean',
                        'options?': ['OptionType'],
                        'disabledRenderOptionLabel?': 'boolean',

                    }],
                    types: {
                        OptionType: {label: 'string', value: 'string', 'children?': 'OptionType'}
                    }
                }
            },
            "ellipsis": true
        },
        {
            "title": "表单配置",
            "dataIndex": "formConfig",
            "width": "6rem",
            "editable": true,
            inputType: 'jsonEditor',
            inputProps: {
                width: '70vw',
                template: {
                    template: [['string']],
                    types: {}
                }
            },
            "ellipsis": true
        },
        {
            "title": "table配置",
            "dataIndex": "tableConfig",
            "width": "6rem",
            "editable": true,
            inputType: 'jsonEditor',
            inputProps: {
                width: '70vw',
                template: {
                    template: {
                        'editRowCount?': 'number',
                        'primaryKey?': 'string',
                        'editModalWidth?': 'string',
                        'formLabelCol?': 'ColProps',
                        'defaultAddRecord?': {},
                        'operationWidth?': 'number',
                        'id?': 'string',
                    },
                    types: {
                        ColProps: {
                            'flex?': 'string',
                            'span?': 'string',
                            'order?': 'string',
                            'offset?': 'string',
                            'push?': 'string',
                            'pull?': 'string',
                            'xs?': 'string',
                            'sm?': 'string',
                            'md?': 'string',
                            'lg?': 'string',
                            'xl?': 'string',
                            'xxl?': 'string'
                        }
                    }
                }
            },
            "ellipsis": true
        },
        {
            "title": "请求配置",
            "dataIndex": "requestConfig",
            "width": "6rem",
            "editable": true,
            inputType: 'jsonEditor',
            inputProps: {
                width: '70vw',
                template: {
                    template: {
                        'requestName': 'string',
                        'primaryKey': 'string',
                    },
                    types: {
                    }
                }
            },
            "ellipsis": true
        },
        {
            "title": "添加时间",
            "dataIndex": "addTime",
            "width": "10rem",
            inputType: 'date',
            "ellipsis": true
        },
        {
            "title": "更新时间",
            "dataIndex": "modifyTimestamp",
            "width": "10rem",
            inputType: 'date',
            "ellipsis": true
        }
    ])

    const {onGetData, onAddRecord, onModifyRecord, onDeleteRecord} = useTableRequest<PageConfigType, 'id'>({
        ...basePageConfigRequest,
        getList: (params) => {
            return basePageConfigRequest.getList({...params, orderBy: 'addTime desc'})
        }
    })


    const getOperations = (node: ReactNode, record: PageConfigType) => {
        return <>
            {node}
        </>
    }

    return <EditableTable<PageConfigType>
        id={'pageConfig-table'}
        primaryKey={'id'}
        columns={columns}
        onGetData={onGetData}
        onAddRecord={onAddRecord}
        onModifyRecord={onModifyRecord}
        onDeleteRecord={onDeleteRecord}
        defaultAddRecord={{}}
        operations={getOperations}
        editModalWidth={'70vw'}
        // operationWidth={280}
    />
}


export default PageConfigList
