export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      auditoria: {
        Row: {
          accion: Database["public"]["Enums"]["accion_auditoria"];
          actor_email: string | null;
          actor_id: string | null;
          actor_rol: string | null;
          actor_tipo: string;
          campos_cambiados: string[];
          created_at: string;
          datos_antes: Json | null;
          datos_despues: Json | null;
          id: number;
          ip: string | null;
          local_id: string | null;
          motivo: string | null;
          registro_id: string | null;
          request_id: string | null;
          tabla: string;
          user_agent: string | null;
        };
        ComputedFields: never;
        Insert: {
          accion: Database["public"]["Enums"]["accion_auditoria"];
          actor_email?: string | null;
          actor_id?: string | null;
          actor_rol?: string | null;
          actor_tipo?: string;
          campos_cambiados?: string[];
          created_at?: string;
          datos_antes?: Json | null;
          datos_despues?: Json | null;
          id?: number;
          ip?: string | null;
          local_id?: string | null;
          motivo?: string | null;
          registro_id?: string | null;
          request_id?: string | null;
          tabla: string;
          user_agent?: string | null;
        };
        Update: {
          accion?: Database["public"]["Enums"]["accion_auditoria"];
          actor_email?: string | null;
          actor_id?: string | null;
          actor_rol?: string | null;
          actor_tipo?: string;
          campos_cambiados?: string[];
          created_at?: string;
          datos_antes?: Json | null;
          datos_despues?: Json | null;
          id?: number;
          ip?: string | null;
          local_id?: string | null;
          motivo?: string | null;
          registro_id?: string | null;
          request_id?: string | null;
          tabla?: string;
          user_agent?: string | null;
        };
        Relationships: [];
      };
      auditoria_2026_11: {
        Row: {
          accion: Database["public"]["Enums"]["accion_auditoria"];
          actor_email: string | null;
          actor_id: string | null;
          actor_rol: string | null;
          actor_tipo: string;
          campos_cambiados: string[];
          created_at: string;
          datos_antes: Json | null;
          datos_despues: Json | null;
          id: number;
          ip: string | null;
          local_id: string | null;
          motivo: string | null;
          registro_id: string | null;
          request_id: string | null;
          tabla: string;
          user_agent: string | null;
        };
        ComputedFields: never;
        Insert: {
          accion: Database["public"]["Enums"]["accion_auditoria"];
          actor_email?: string | null;
          actor_id?: string | null;
          actor_rol?: string | null;
          actor_tipo?: string;
          campos_cambiados?: string[];
          created_at?: string;
          datos_antes?: Json | null;
          datos_despues?: Json | null;
          id?: number;
          ip?: string | null;
          local_id?: string | null;
          motivo?: string | null;
          registro_id?: string | null;
          request_id?: string | null;
          tabla: string;
          user_agent?: string | null;
        };
        Update: {
          accion?: Database["public"]["Enums"]["accion_auditoria"];
          actor_email?: string | null;
          actor_id?: string | null;
          actor_rol?: string | null;
          actor_tipo?: string;
          campos_cambiados?: string[];
          created_at?: string;
          datos_antes?: Json | null;
          datos_despues?: Json | null;
          id?: number;
          ip?: string | null;
          local_id?: string | null;
          motivo?: string | null;
          registro_id?: string | null;
          request_id?: string | null;
          tabla?: string;
          user_agent?: string | null;
        };
        Relationships: [];
      };
      auditoria_2026_12: {
        Row: {
          accion: Database["public"]["Enums"]["accion_auditoria"];
          actor_email: string | null;
          actor_id: string | null;
          actor_rol: string | null;
          actor_tipo: string;
          campos_cambiados: string[];
          created_at: string;
          datos_antes: Json | null;
          datos_despues: Json | null;
          id: number;
          ip: string | null;
          local_id: string | null;
          motivo: string | null;
          registro_id: string | null;
          request_id: string | null;
          tabla: string;
          user_agent: string | null;
        };
        ComputedFields: never;
        Insert: {
          accion: Database["public"]["Enums"]["accion_auditoria"];
          actor_email?: string | null;
          actor_id?: string | null;
          actor_rol?: string | null;
          actor_tipo?: string;
          campos_cambiados?: string[];
          created_at?: string;
          datos_antes?: Json | null;
          datos_despues?: Json | null;
          id?: number;
          ip?: string | null;
          local_id?: string | null;
          motivo?: string | null;
          registro_id?: string | null;
          request_id?: string | null;
          tabla: string;
          user_agent?: string | null;
        };
        Update: {
          accion?: Database["public"]["Enums"]["accion_auditoria"];
          actor_email?: string | null;
          actor_id?: string | null;
          actor_rol?: string | null;
          actor_tipo?: string;
          campos_cambiados?: string[];
          created_at?: string;
          datos_antes?: Json | null;
          datos_despues?: Json | null;
          id?: number;
          ip?: string | null;
          local_id?: string | null;
          motivo?: string | null;
          registro_id?: string | null;
          request_id?: string | null;
          tabla?: string;
          user_agent?: string | null;
        };
        Relationships: [];
      };
      auditoria_2027_01: {
        Row: {
          accion: Database["public"]["Enums"]["accion_auditoria"];
          actor_email: string | null;
          actor_id: string | null;
          actor_rol: string | null;
          actor_tipo: string;
          campos_cambiados: string[];
          created_at: string;
          datos_antes: Json | null;
          datos_despues: Json | null;
          id: number;
          ip: string | null;
          local_id: string | null;
          motivo: string | null;
          registro_id: string | null;
          request_id: string | null;
          tabla: string;
          user_agent: string | null;
        };
        ComputedFields: never;
        Insert: {
          accion: Database["public"]["Enums"]["accion_auditoria"];
          actor_email?: string | null;
          actor_id?: string | null;
          actor_rol?: string | null;
          actor_tipo?: string;
          campos_cambiados?: string[];
          created_at?: string;
          datos_antes?: Json | null;
          datos_despues?: Json | null;
          id?: number;
          ip?: string | null;
          local_id?: string | null;
          motivo?: string | null;
          registro_id?: string | null;
          request_id?: string | null;
          tabla: string;
          user_agent?: string | null;
        };
        Update: {
          accion?: Database["public"]["Enums"]["accion_auditoria"];
          actor_email?: string | null;
          actor_id?: string | null;
          actor_rol?: string | null;
          actor_tipo?: string;
          campos_cambiados?: string[];
          created_at?: string;
          datos_antes?: Json | null;
          datos_despues?: Json | null;
          id?: number;
          ip?: string | null;
          local_id?: string | null;
          motivo?: string | null;
          registro_id?: string | null;
          request_id?: string | null;
          tabla?: string;
          user_agent?: string | null;
        };
        Relationships: [];
      };
      auditoria_default: {
        Row: {
          accion: Database["public"]["Enums"]["accion_auditoria"];
          actor_email: string | null;
          actor_id: string | null;
          actor_rol: string | null;
          actor_tipo: string;
          campos_cambiados: string[];
          created_at: string;
          datos_antes: Json | null;
          datos_despues: Json | null;
          id: number;
          ip: string | null;
          local_id: string | null;
          motivo: string | null;
          registro_id: string | null;
          request_id: string | null;
          tabla: string;
          user_agent: string | null;
        };
        ComputedFields: never;
        Insert: {
          accion: Database["public"]["Enums"]["accion_auditoria"];
          actor_email?: string | null;
          actor_id?: string | null;
          actor_rol?: string | null;
          actor_tipo?: string;
          campos_cambiados?: string[];
          created_at?: string;
          datos_antes?: Json | null;
          datos_despues?: Json | null;
          id?: number;
          ip?: string | null;
          local_id?: string | null;
          motivo?: string | null;
          registro_id?: string | null;
          request_id?: string | null;
          tabla: string;
          user_agent?: string | null;
        };
        Update: {
          accion?: Database["public"]["Enums"]["accion_auditoria"];
          actor_email?: string | null;
          actor_id?: string | null;
          actor_rol?: string | null;
          actor_tipo?: string;
          campos_cambiados?: string[];
          created_at?: string;
          datos_antes?: Json | null;
          datos_despues?: Json | null;
          id?: number;
          ip?: string | null;
          local_id?: string | null;
          motivo?: string | null;
          registro_id?: string | null;
          request_id?: string | null;
          tabla?: string;
          user_agent?: string | null;
        };
        Relationships: [];
      };
      consecutivos: {
        Row: {
          anio: number;
          id: string;
          local_id: string;
          longitud: number;
          prefijo: string;
          tipo: string;
          ultimo_numero: number;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          anio: number;
          id?: string;
          local_id: string;
          longitud?: number;
          prefijo?: string;
          tipo: string;
          ultimo_numero?: number;
          updated_at?: string;
        };
        Update: {
          anio?: number;
          id?: string;
          local_id?: string;
          longitud?: number;
          prefijo?: string;
          tipo?: string;
          ultimo_numero?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "consecutivos_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
        ];
      };
      documentos: {
        Row: {
          created_at: string;
          created_by: string | null;
          entidad_id: string;
          entidad_tipo: string;
          es_sensible: boolean;
          hash_sha256: string;
          id: string;
          local_id: string;
          mime: string;
          nombre: string;
          reemplaza_id: string | null;
          storage_path: string;
          tamano: number;
          version: number;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          created_by?: string | null;
          entidad_id: string;
          entidad_tipo: string;
          es_sensible?: boolean;
          hash_sha256: string;
          id?: string;
          local_id: string;
          mime: string;
          nombre: string;
          reemplaza_id?: string | null;
          storage_path: string;
          tamano: number;
          version?: number;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          entidad_id?: string;
          entidad_tipo?: string;
          es_sensible?: boolean;
          hash_sha256?: string;
          id?: string;
          local_id?: string;
          mime?: string;
          nombre?: string;
          reemplaza_id?: string | null;
          storage_path?: string;
          tamano?: number;
          version?: number;
        };
        Relationships: [
          {
            foreignKeyName: "documentos_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "documentos_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "documentos_reemplaza_id_fkey";
            columns: ["reemplaza_id"];
            isOneToOne: false;
            referencedRelation: "documentos";
            referencedColumns: ["id"];
          },
        ];
      };
      esquema_migraciones: {
        Row: {
          aplicado_en: string;
          nombre: string;
          version: string;
        };
        ComputedFields: never;
        Insert: {
          aplicado_en?: string;
          nombre: string;
          version: string;
        };
        Update: {
          aplicado_en?: string;
          nombre?: string;
          version?: string;
        };
        Relationships: [];
      };
      idempotencia: {
        Row: {
          action: string;
          created_at: string;
          expires_at: string;
          id: string;
          key: string;
          local_id: string;
          request_hash: string;
          result: Json | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          action: string;
          created_at?: string;
          expires_at?: string;
          id?: string;
          key: string;
          local_id: string;
          request_hash: string;
          result?: Json | null;
          user_id: string;
        };
        Update: {
          action?: string;
          created_at?: string;
          expires_at?: string;
          id?: string;
          key?: string;
          local_id?: string;
          request_hash?: string;
          result?: Json | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "idempotencia_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "idempotencia_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
        ];
      };
      locales: {
        Row: {
          ciudad: string | null;
          created_at: string;
          created_by: string | null;
          departamento: string | null;
          direccion: string | null;
          email: string | null;
          estado: Database["public"]["Enums"]["estado_local"];
          fecha_apertura: string | null;
          id: string;
          logo_documento_id: string | null;
          moneda: string;
          nit: string | null;
          nombre: string;
          telefono: string | null;
          updated_at: string;
          zona_horaria: string;
        };
        ComputedFields: never;
        Insert: {
          ciudad?: string | null;
          created_at?: string;
          created_by?: string | null;
          departamento?: string | null;
          direccion?: string | null;
          email?: string | null;
          estado?: Database["public"]["Enums"]["estado_local"];
          fecha_apertura?: string | null;
          id?: string;
          logo_documento_id?: string | null;
          moneda?: string;
          nit?: string | null;
          nombre: string;
          telefono?: string | null;
          updated_at?: string;
          zona_horaria?: string;
        };
        Update: {
          ciudad?: string | null;
          created_at?: string;
          created_by?: string | null;
          departamento?: string | null;
          direccion?: string | null;
          email?: string | null;
          estado?: Database["public"]["Enums"]["estado_local"];
          fecha_apertura?: string | null;
          id?: string;
          logo_documento_id?: string | null;
          moneda?: string;
          nit?: string | null;
          nombre?: string;
          telefono?: string | null;
          updated_at?: string;
          zona_horaria?: string;
        };
        Relationships: [
          {
            foreignKeyName: "fk_locales_logo_documento";
            columns: ["logo_documento_id"];
            isOneToOne: false;
            referencedRelation: "documentos";
            referencedColumns: ["id"];
          },
        ];
      };
      parametros_local: {
        Row: {
          clave: string;
          descripcion: string | null;
          grupo: string;
          id: string;
          local_id: string;
          tipo: string;
          updated_at: string;
          updated_by: string | null;
          valor: NonNullable<Json>;
        };
        ComputedFields: never;
        Insert: {
          clave: string;
          descripcion?: string | null;
          grupo?: string;
          id?: string;
          local_id: string;
          tipo?: string;
          updated_at?: string;
          updated_by?: string | null;
          valor: NonNullable<Json>;
        };
        Update: {
          clave?: string;
          descripcion?: string | null;
          grupo?: string;
          id?: string;
          local_id?: string;
          tipo?: string;
          updated_at?: string;
          updated_by?: string | null;
          valor?: NonNullable<Json>;
        };
        Relationships: [
          {
            foreignKeyName: "parametros_local_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "parametros_local_updated_by_fkey";
            columns: ["updated_by"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
        ];
      };
      perfiles: {
        Row: {
          activo: boolean;
          apellidos: string;
          created_at: string;
          debe_cambiar_password: boolean;
          documento: string | null;
          email: string;
          id: string;
          local_id: string | null;
          mfa_habilitado: boolean;
          nombres: string;
          password_changed_at: string | null;
          rol: Database["public"]["Enums"]["rol_usuario"];
          telefono: string | null;
          ultimo_acceso: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          activo?: boolean;
          apellidos: string;
          created_at?: string;
          debe_cambiar_password?: boolean;
          documento?: string | null;
          email: string;
          id: string;
          local_id?: string | null;
          mfa_habilitado?: boolean;
          nombres: string;
          password_changed_at?: string | null;
          rol: Database["public"]["Enums"]["rol_usuario"];
          telefono?: string | null;
          ultimo_acceso?: string | null;
          updated_at?: string;
        };
        Update: {
          activo?: boolean;
          apellidos?: string;
          created_at?: string;
          debe_cambiar_password?: boolean;
          documento?: string | null;
          email?: string;
          id?: string;
          local_id?: string | null;
          mfa_habilitado?: boolean;
          nombres?: string;
          password_changed_at?: string | null;
          rol?: Database["public"]["Enums"]["rol_usuario"];
          telefono?: string | null;
          ultimo_acceso?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "perfiles_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      current_aal: { Args: Record<PropertyKey, never>; Returns: string };
      current_activo: { Args: Record<PropertyKey, never>; Returns: boolean };
      current_local_id: { Args: Record<PropertyKey, never>; Returns: string };
      current_rol: { Args: Record<PropertyKey, never>; Returns: string };
      custom_access_token_hook: { Args: { event: Json }; Returns: Json };
      fn_actualizar_local: {
        Args: {
          p_ciudad?: string;
          p_departamento?: string;
          p_direccion?: string;
          p_email?: string;
          p_estado?: Database["public"]["Enums"]["estado_local"];
          p_local_id: string;
          p_moneda?: string;
          p_nit?: string;
          p_nombre?: string;
          p_telefono?: string;
          p_zona_horaria?: string;
        };
        Returns: undefined;
      };
      fn_actualizar_perfil: {
        Args: {
          p_activo?: boolean;
          p_apellidos?: string;
          p_documento?: string;
          p_nombres?: string;
          p_perfil_id: string;
          p_rol?: Database["public"]["Enums"]["rol_usuario"];
          p_telefono?: string;
        };
        Returns: undefined;
      };
      fn_auditoria_asegurar_particion: {
        Args: { p_mes: string };
        Returns: string;
      };
      fn_bootstrap_superadmin: {
        Args: { p_apellidos: string; p_nombres: string; p_user_id: string };
        Returns: string;
      };
      fn_configurar_consecutivo: {
        Args: {
          p_anio?: number;
          p_local_id: string;
          p_longitud: number;
          p_prefijo: string;
          p_tipo: string;
          p_ultimo_numero: number;
        };
        Returns: undefined;
      };
      fn_crear_configuracion_inicial: {
        Args: { p_local_id: string };
        Returns: undefined;
      };
      fn_crear_local: {
        Args: {
          p_ciudad?: string;
          p_departamento?: string;
          p_direccion?: string;
          p_email?: string;
          p_fecha_apertura?: string;
          p_moneda?: string;
          p_nit?: string;
          p_nombre: string;
          p_telefono?: string;
          p_zona_horaria?: string;
        };
        Returns: string;
      };
      fn_crear_local_con_admin: {
        Args: {
          p_admin_apellidos: string;
          p_admin_nombres: string;
          p_admin_user_id: string;
          p_ciudad?: string;
          p_departamento?: string;
          p_direccion?: string;
          p_email?: string;
          p_fecha_apertura?: string;
          p_moneda?: string;
          p_nit?: string;
          p_nombre: string;
          p_telefono?: string;
          p_zona_horaria?: string;
        };
        Returns: string;
      };
      fn_crear_perfil: {
        Args: {
          p_apellidos: string;
          p_documento?: string;
          p_local_id: string;
          p_nombres: string;
          p_rol: Database["public"]["Enums"]["rol_usuario"];
          p_telefono?: string;
          p_user_id: string;
        };
        Returns: string;
      };
      fn_marcar_mfa: {
        Args: { p_habilitado: boolean; p_perfil_id: string };
        Returns: undefined;
      };
      fn_marcar_password_cambiada: {
        Args: Record<PropertyKey, never>;
        Returns: undefined;
      };
      fn_marcar_password_temporal: {
        Args: { p_perfil_id: string };
        Returns: undefined;
      };
      fn_registrar_acceso: {
        Args: { p_accion: Database["public"]["Enums"]["accion_auditoria"] };
        Returns: undefined;
      };
      fn_registrar_auditoria: {
        Args: {
          p_accion: Database["public"]["Enums"]["accion_auditoria"];
          p_datos_antes: Json;
          p_datos_despues: Json;
          p_local_id: string;
          p_motivo?: string;
          p_registro_id: string;
          p_tabla: string;
        };
        Returns: undefined;
      };
      fn_registrar_descarga: {
        Args: { p_documento_id: string };
        Returns: undefined;
      };
      fn_registrar_documento: {
        Args: {
          p_entidad_id: string;
          p_entidad_tipo: string;
          p_es_sensible?: boolean;
          p_hash_sha256: string;
          p_local_id: string;
          p_mime: string;
          p_nombre: string;
          p_storage_path: string;
          p_tamano: number;
        };
        Returns: string;
      };
      fn_siguiente_consecutivo: {
        Args: { p_anio?: number; p_local_id?: string; p_tipo: string };
        Returns: string;
      };
      fn_upsert_parametro: {
        Args: {
          p_clave: string;
          p_descripcion?: string;
          p_grupo: string;
          p_local_id: string;
          p_tipo: string;
          p_valor: Json;
        };
        Returns: undefined;
      };
      is_admin_local: { Args: Record<PropertyKey, never>; Returns: boolean };
      is_auditor: { Args: Record<PropertyKey, never>; Returns: boolean };
      is_colaborador: { Args: Record<PropertyKey, never>; Returns: boolean };
      is_staff: { Args: Record<PropertyKey, never>; Returns: boolean };
      is_superadmin: { Args: Record<PropertyKey, never>; Returns: boolean };
    };
    Enums: {
      accion_auditoria:
        | "insert"
        | "update"
        | "delete"
        | "anulacion"
        | "login"
        | "logout"
        | "export"
        | "import"
        | "print"
        | "view"
        | "job"
        | "download";
      estado_local: "activo" | "suspendido" | "archivado";
      rol_usuario: "superadmin" | "administrador" | "colaborador" | "auditor";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  "public"
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      accion_auditoria: [
        "insert",
        "update",
        "delete",
        "anulacion",
        "login",
        "logout",
        "export",
        "import",
        "print",
        "view",
        "job",
        "download",
      ],
      estado_local: ["activo", "suspendido", "archivado"],
      rol_usuario: ["superadmin", "administrador", "colaborador", "auditor"],
    },
  },
} as const;
