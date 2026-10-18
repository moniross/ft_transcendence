import { createContext } from "react";

export interface FieldContextValue {
	id: string;
	invalid: boolean;
}

const FieldContext = createContext<FieldContextValue | null>(null);

export default FieldContext;
