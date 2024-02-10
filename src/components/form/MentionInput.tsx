import {Dropdown, Input, InputProps, SelectProps} from "antd";
import {BaseFormItemPropsType} from "../../types/commonTypes";
import * as React from "react";
import {useEffect, useMemo, useState} from "react";
import {MenuItemType} from "antd/lib/menu/hooks/useItems";
import {sortByMatch} from "../../utils/common";

function MentionInput({
                          value,
                          onChange,
                          // dropdownMatchSelectWidth,
                          optionLabelProp,
                          options,
                          onBlur,
                          style,
                          ...props
                      }: Omit<InputProps, 'value' | 'onChange'> & Pick<SelectProps<string>, 'options' | 'optionLabelProp'> & BaseFormItemPropsType<string>) {

    const menus = useMemo<MenuItemType[]>(() => {
        const opts = sortByMatch((options?.map(item => {
            return {
                key: item.value || '',
                value: item.value,
                label: item.label,
                disabled: item.disabled
            }
        }) || []), value || '', 'value') as any
        const matched = options?.find(item => item.value === value)
        if (matched) {
            return opts
        }
        if (value) {
            return [{label: value, value: value, key: value}, ...opts]
        }
        return opts
    }, [value, options])

    const [selected, setSelected] = useState(0)

    const [open, setOpen] = useState(false)
    useEffect(() => {
        if (!open) {
            onBlur?.(value as any)
        }
    }, [open])

    return <Dropdown menu={{
        items: menus, selectable: true, selectedKeys: [menus[selected]?.key as string || ''], onClick: (e) => {
            onChange?.(e.key)
        }
    }} open={open} arrow overlayStyle={{maxHeight:'200px',overflow:'auto'}}>
        <div style={{position: 'relative', width: 'auto',height:'31px', ...style}} title={menus[selected]?.label?.toString()}>
            <span style={{
                visibility: "hidden",
                padding: '0 12px',
                whiteSpace: 'nowrap',
                overflow: 'hidden'
            }}>{value}</span>
            <Input style={{position: "absolute", width: '100%', left: '0', top: '0'}}
                   {...props}
                   value={value} onChange={(e) => onChange?.(e.target.value)}
                   onFocus={() => {
                       setOpen(true)
                   }
                   }
                   onKeyDown={(e) => {
                       if (e.code === 'ArrowDown') {
                           setSelected(selected + 1)
                       }
                       if (e.code === 'ArrowUp') {
                           setSelected(selected - 1)
                       }
                   }
                   }
                   onPressEnter={(e) => {
                       if (menus[selected]?.key as string) {
                           onChange?.(menus[selected]?.key as string)
                       }
                       (e.target as any).blur()
                   }}
                   onBlur={(e) => {
                       setSelected(0)
                       setTimeout((e) => {
                           setOpen(false)
                       }, 300)
                   }}
            />
        </div>
    </Dropdown>
}

export default MentionInput
