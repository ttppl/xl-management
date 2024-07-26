import {Select, SelectProps} from "antd";

function ColumnAuthoritySelector (props:SelectProps){
    return <Select options={[{label: '公开', value: 'PUBLIC'}, {label: '私有', value: 'PRIVATE'},{label: '授权', value: 'AUTH'}]}
        {...props}
                   />
}

export default ColumnAuthoritySelector