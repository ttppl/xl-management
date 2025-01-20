import { CSSProperties, FC, HTMLAttributes, useMemo } from 'react';
import flexStyles from './Flex.module.scss'
import {isArray} from "lodash";

interface FlexProps extends HTMLAttributes<HTMLDivElement> {
  display?: 'flex' | 'inline-flex';
  justify?: 'center' | 'start' | 'end' | 'between' | 'around' | 'evenly';
  align?: 'center' | 'start' | 'end' | 'stretch' | 'initial' | 'inherit' | 'baseline';
  direction?: 'row' | 'row-reverse' | 'column' | 'column-reverse';
  wrap?: 'nowrap' | 'wrap' | 'wrap-reverse';
  width?: number | string;
  height?: number | string;
  style?: CSSProperties;
  className?: string;
  flexGap?:number|number[]
}

enum FlexLayout {
  center = 'center',
  start = 'flex-start',
  end = 'flex-end',
  between = 'space-between',
  around = 'space-around',
  evenly = 'space-evenly',
  baseline = 'baseline',
  initial = 'initial',
  inherit = 'inherit',
  stretch = 'stretch',
}

export const Flex: FC<FlexProps> & { Item: FC<FlexItemProps> } = ({
  children,
  display,
  direction,
  wrap,
  justify='start',
  align='start',
  width,
  height,
  style,
  className,
                                                                    flexGap,
  ...props
}) => {
  const styles = useMemo<CSSProperties>(() => {
    const stl:any = {
      display: display || 'flex',
      flexDirection: direction,
      flexWrap: wrap,
      justifyContent: FlexLayout[justify],
      alignItems: FlexLayout[align],
      width,
      height,
      ...style,
    };
    if(flexGap){
      if(isArray(flexGap)) {
        stl['--flex-gap-h'] = flexGap[0]+'px'
        stl['--flex-gap-v'] = flexGap[1]+'px'
      }else {
        stl['--flex-gap-h'] = flexGap+'px'
        stl['--flex-gap-v'] = flexGap+'px'
      }
    }
    Object.keys(stl).forEach((key) => {
      if (!stl[key] && stl[key] !== 0) {
        delete stl[key];
      }
    });
    return stl;
  }, [display, direction, wrap, justify, align, width, height, style, flexGap]);
  return (
    <div style={styles} className={`${className} flex-container ${flexStyles.flexItem}`} {...props}>
      {children}
    </div>
  );
};

interface FlexItemProps extends FlexProps {
  flex?: string;
  grow?: string | number;
  shrink?: string | number;
  basis?: string | number;
}

export const FlexItem: FC<FlexItemProps> = ({
  children,
  flex,
  grow,
  shrink,
  basis,
  display,
  direction,
  wrap,
  justify,
  align,
  width,
  height,
  style,
  className,
  ...props
}) => {
  const styles = useMemo<CSSProperties>(() => {
    const stl:any = {
      display: display || undefined,
      flexDirection: direction || undefined,
      flexWrap: wrap || undefined,
      justifyContent: justify ? FlexLayout[justify] : undefined,
      alignItems: align ? FlexLayout[align] : undefined,
      flexGrow: grow,
      flexShrink: shrink,
      flexBasis: basis,
      flex,
      width,
      height,
      ...style,
    };
    Object.keys(stl).forEach((key) => {
      if (!stl[key] && stl[key] !== 0) {
        delete stl[key];
      }
    });
    return stl;
  }, [flex, grow, shrink, basis, display, direction, wrap, justify, align, width, height, style]);
  return (
    <div style={styles} className={`${className} flex-item-container`} {...props}>
      {children}
    </div>
  );
};

Flex.Item = FlexItem;

export default Flex;
