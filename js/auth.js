import { supabase } from "./supabase-config.js";

export class RoleManager {
    constructor(onRoleChange) {
        this.currentUser = null;
        this.onRoleChange = onRoleChange;
    }

    isAdmin() {
        return this.currentUser?.app_metadata?.role === "admin";
    }

    async initialize() {
        const { data, error } = await supabase.auth.getSession();
        if (error) throw error;

        this.currentUser = data.session?.user ?? null;
        this.onRoleChange?.();
        supabase.auth.onAuthStateChange((_event, session) => {
            this.currentUser = session?.user ?? null;
            this.onRoleChange?.();
        });
    }

    async login(email, password) {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;

        this.currentUser = data.user;
        if (!this.isAdmin()) {
            await supabase.auth.signOut();
            this.currentUser = null;
            this.onRoleChange?.();
            return false;
        }

        this.onRoleChange?.();
        return true;
    }

    async logout() {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
        this.currentUser = null;
        this.onRoleChange?.();
    }
}
