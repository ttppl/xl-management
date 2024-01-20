import {BaseFormItemPropsType} from "../../types/commonTypes";
import {Popover} from "antd";
import {SketchPicker} from "react-color";
import {useMemo} from "react";
import {replace} from "lodash";

function ColorPicker({value, onChange}: BaseFormItemPropsType<string>) {
    const color = useMemo(() => {
        if (value?.includes('rgba')) {
            const c = value?.replace(' ', '')
                .replace('rgba', '')
                .replace('(', '')
                .replace(')', '')
                .split(',')
            return {
                r: parseFloat(c[0]),
                g: parseFloat(c[1]),
                b: parseFloat(c[2]),
                a: parseFloat(c[3])
            }
        }
        return value
    }, [value])
    const handleColorChange = (e: any) => {
        if ((e as any).source === 'rgb') {
            onChange?.(`rgba(${e.rgb.r},${e.rgb.g},${e.rgb.b},${e.rgb.a})`)
        } else {
            onChange?.(e.hex)
        }
    }
    return <Popover trigger={'click'}
                    content={<SketchPicker color={color}
                                           onChangeComplete={handleColorChange}
                                           onChange={handleColorChange}/>}
    >

        <div title={'选择颜色'} style={{
            padding: '5px 5px',
            background: '#fff',
            borderRadius: '1px',
            boxShadow: '0 0 0 1px rgba(0,0,0,.1)',
            display: 'inline-flex',
            alignItems:"center",
            justifyContent:'center',
            cursor: 'pointer',
            whiteSpace:"nowrap",
        }}>
            <div style={{
                display: 'inline-block',
                width: '36px',
                height: '14px',
                borderRadius: '2px',
                background: value,
            }}/>
        </div>
    </Popover>
}

export default ColorPicker
