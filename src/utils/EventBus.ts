class EventBus {
    private _events: { [key: string]: Function[] };

    constructor() {
        this._events = {};
    }

    $on(event: string | string[], fn: Function): void {
        if (Array.isArray(event)) {
            for (let i = 0, l = event.length; i < l; i++) {
                this.$on(event[i], fn);
            }
        } else {
            (this._events[event] || (this._events[event] = [])).push(fn);
        }
    }

    $onOnce(event: string, fn: Function): void {
        const handler = (...args: any[]) => {
            this.$off(event, handler);
            fn.apply(null, args);
        };

        handler.fn = fn;
        this.$on(event, handler);
    }

    $off(event?: string | string[], fn?: Function): void {
        if (!event) {
            this._events = {};
            return
        }
        if (Array.isArray(event)) {
            for (let i = 0, l = event.length; i < l; i++) {
                this.$off(event[i], fn);
            }
        }else{
            const cbs = this._events[event];
            if (!cbs) {
                return;
            }
            if (arguments.length === 1) {
                delete this._events[event]
            }
            let cb;
            let i = cbs.length;
            while (i--) {
                cb = cbs[i];
                if (cb === fn || (cb as any).fn === fn) {
                    cbs.splice(i, 1);
                    break;
                }
            }
        }

    }

    $emit(event: string, ...args: any[]): void {
        if (!this._events[event]) {
            throw new Error(event + '无订阅者');
        }
        const cbs = [...this._events[event]];
        if (cbs) {
            for (let i = 0, l = cbs.length; i < l; i++) {
                try {
                    cbs[i].apply(null, args.slice(1));
                } catch (e) {
                    throw new Error(`event handler for "${event}"`);
                }
            }
        }
    }
}

export default new EventBus();
