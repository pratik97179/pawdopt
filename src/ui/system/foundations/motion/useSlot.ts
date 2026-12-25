import {
  Children,
  cloneElement,
  useCallback,
  useRef,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";

/**
 * Takes hold of a component's single child element without wrapping it, so
 * motion primitives add no DOM and stay valid in any content model. The
 * child's own ref keeps working.
 * @param children exactly one element
 * @returns a ref to the child's node, and the child to render
 */
export function useSlot<T extends Element>(children: ReactNode) {
  const child = Children.only(children) as ReactElement<{ ref?: Ref<T> }>;
  const own = child.props.ref;
  const ref = useRef<T | null>(null);

  const attach = useCallback(
    (node: T | null) => {
      ref.current = node;
      const cleanup = typeof own === "function" ? own(node) : undefined;
      if (own && typeof own !== "function") own.current = node;
      return () => {
        ref.current = null;
        if (typeof cleanup === "function") cleanup();
        else if (typeof own === "function") own(null);
        else if (own) own.current = null;
      };
    },
    [own],
  );

  return { ref, element: cloneElement(child, { ref: attach }) };
}
