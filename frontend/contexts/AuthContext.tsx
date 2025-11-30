import { createContext, useState } from "react";
import { type AuthResponse } from '@/lib/api';

type GetSetAuth = {
    value: ReturnType<typeof useState<AuthResponse>>[0];
    setValue: ReturnType<typeof useState<AuthResponse>>[1];
};

export const AuthContext = createContext<GetSetAuth>({
    value: undefined,
    setValue: () => undefined
});