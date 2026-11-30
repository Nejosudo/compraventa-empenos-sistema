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
      articulo_bloqueos: {
        Row: {
          articulo_id: string;
          created_at: string;
          entidad_id: string | null;
          local_id: string;
          tipo: string;
        };
        ComputedFields: never;
        Insert: {
          articulo_id: string;
          created_at?: string;
          entidad_id?: string | null;
          local_id: string;
          tipo: string;
        };
        Update: {
          articulo_id?: string;
          created_at?: string;
          entidad_id?: string | null;
          local_id?: string;
          tipo?: string;
        };
        Relationships: [
          {
            foreignKeyName: "articulo_bloqueos_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: true;
            referencedRelation: "articulos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "articulo_bloqueos_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: true;
            referencedRelation: "vw_articulos_colaborador";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "articulo_bloqueos_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
        ];
      };
      articulos: {
        Row: {
          activo: boolean;
          anio: number | null;
          categoria_id: string;
          codigo_interno: string;
          color: string | null;
          condicion: Database["public"]["Enums"]["condicion_articulo"];
          costo_total_cache: number;
          created_at: string;
          created_by: string | null;
          descripcion: string;
          estado: Database["public"]["Enums"]["estado_articulo"];
          fecha_ingreso: string;
          id: string;
          linea: string | null;
          local_id: string;
          marca: string | null;
          modelo: string | null;
          observaciones: string | null;
          origen_id: string | null;
          origen_tipo: string;
          placa: string | null;
          precio_venta: number;
          propiedad: Database["public"]["Enums"]["propiedad_articulo"];
          publicado_para_venta: boolean;
          serial: string | null;
          ubicacion: string | null;
          updated_at: string;
          updated_by: string | null;
          valor_avaluo: number;
          version: number;
        };
        ComputedFields: never;
        Insert: {
          activo?: boolean;
          anio?: number | null;
          categoria_id: string;
          codigo_interno: string;
          color?: string | null;
          condicion?: Database["public"]["Enums"]["condicion_articulo"];
          costo_total_cache?: number;
          created_at?: string;
          created_by?: string | null;
          descripcion: string;
          estado?: Database["public"]["Enums"]["estado_articulo"];
          fecha_ingreso?: string;
          id?: string;
          linea?: string | null;
          local_id: string;
          marca?: string | null;
          modelo?: string | null;
          observaciones?: string | null;
          origen_id?: string | null;
          origen_tipo?: string;
          placa?: string | null;
          precio_venta?: number;
          propiedad?: Database["public"]["Enums"]["propiedad_articulo"];
          publicado_para_venta?: boolean;
          serial?: string | null;
          ubicacion?: string | null;
          updated_at?: string;
          updated_by?: string | null;
          valor_avaluo?: number;
          version?: number;
        };
        Update: {
          activo?: boolean;
          anio?: number | null;
          categoria_id?: string;
          codigo_interno?: string;
          color?: string | null;
          condicion?: Database["public"]["Enums"]["condicion_articulo"];
          costo_total_cache?: number;
          created_at?: string;
          created_by?: string | null;
          descripcion?: string;
          estado?: Database["public"]["Enums"]["estado_articulo"];
          fecha_ingreso?: string;
          id?: string;
          linea?: string | null;
          local_id?: string;
          marca?: string | null;
          modelo?: string | null;
          observaciones?: string | null;
          origen_id?: string | null;
          origen_tipo?: string;
          placa?: string | null;
          precio_venta?: number;
          propiedad?: Database["public"]["Enums"]["propiedad_articulo"];
          publicado_para_venta?: boolean;
          serial?: string | null;
          ubicacion?: string | null;
          updated_at?: string;
          updated_by?: string | null;
          valor_avaluo?: number;
          version?: number;
        };
        Relationships: [
          {
            foreignKeyName: "articulos_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "articulos_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "articulos_updated_by_fkey";
            columns: ["updated_by"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fk_articulos_categoria";
            columns: ["local_id", "categoria_id"];
            isOneToOne: false;
            referencedRelation: "categorias_articulo";
            referencedColumns: ["local_id", "id"];
          },
        ];
      };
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
      categorias_articulo: {
        Row: {
          activo: boolean;
          created_at: string;
          id: string;
          local_id: string;
          nombre: string;
          padre_id: string | null;
          requiere_placa: boolean;
          requiere_serial: boolean;
          requiere_soat: boolean;
          requiere_tecnomecanica: boolean;
          requiere_traspaso: boolean;
          tipo_control: Database["public"]["Enums"]["tipo_control_categoria"];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          activo?: boolean;
          created_at?: string;
          id?: string;
          local_id: string;
          nombre: string;
          padre_id?: string | null;
          requiere_placa?: boolean;
          requiere_serial?: boolean;
          requiere_soat?: boolean;
          requiere_tecnomecanica?: boolean;
          requiere_traspaso?: boolean;
          tipo_control?: Database["public"]["Enums"]["tipo_control_categoria"];
          updated_at?: string;
        };
        Update: {
          activo?: boolean;
          created_at?: string;
          id?: string;
          local_id?: string;
          nombre?: string;
          padre_id?: string | null;
          requiere_placa?: boolean;
          requiere_serial?: boolean;
          requiere_soat?: boolean;
          requiere_tecnomecanica?: boolean;
          requiere_traspaso?: boolean;
          tipo_control?: Database["public"]["Enums"]["tipo_control_categoria"];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "categorias_articulo_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "categorias_articulo_padre_id_fkey";
            columns: ["padre_id"];
            isOneToOne: false;
            referencedRelation: "categorias_articulo";
            referencedColumns: ["id"];
          },
        ];
      };
      checklist_items: {
        Row: {
          articulo_id: string;
          checklist_id: string;
          contado: boolean;
          created_at: string;
          esperado: boolean;
          estado: Database["public"]["Enums"]["estado_item_checklist"];
          evidencia_documento_id: string | null;
          id: string;
          local_id: string;
          observacion: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          articulo_id: string;
          checklist_id: string;
          contado?: boolean;
          created_at?: string;
          esperado?: boolean;
          estado?: Database["public"]["Enums"]["estado_item_checklist"];
          evidencia_documento_id?: string | null;
          id?: string;
          local_id: string;
          observacion?: string | null;
          updated_at?: string;
        };
        Update: {
          articulo_id?: string;
          checklist_id?: string;
          contado?: boolean;
          created_at?: string;
          esperado?: boolean;
          estado?: Database["public"]["Enums"]["estado_item_checklist"];
          evidencia_documento_id?: string | null;
          id?: string;
          local_id?: string;
          observacion?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "checklist_items_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: false;
            referencedRelation: "articulos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "checklist_items_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: false;
            referencedRelation: "vw_articulos_colaborador";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "checklist_items_checklist_id_fkey";
            columns: ["checklist_id"];
            isOneToOne: false;
            referencedRelation: "checklists_inventario";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "checklist_items_evidencia_documento_id_fkey";
            columns: ["evidencia_documento_id"];
            isOneToOne: false;
            referencedRelation: "documentos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "checklist_items_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
        ];
      };
      checklist_resoluciones: {
        Row: {
          accion: string;
          autorizado_por: string | null;
          checklist_item_id: string;
          created_at: string;
          evidencia_documento_id: string | null;
          id: string;
          local_id: string;
          motivo: string;
        };
        ComputedFields: never;
        Insert: {
          accion: string;
          autorizado_por?: string | null;
          checklist_item_id: string;
          created_at?: string;
          evidencia_documento_id?: string | null;
          id?: string;
          local_id: string;
          motivo: string;
        };
        Update: {
          accion?: string;
          autorizado_por?: string | null;
          checklist_item_id?: string;
          created_at?: string;
          evidencia_documento_id?: string | null;
          id?: string;
          local_id?: string;
          motivo?: string;
        };
        Relationships: [
          {
            foreignKeyName: "checklist_resoluciones_autorizado_por_fkey";
            columns: ["autorizado_por"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "checklist_resoluciones_checklist_item_id_fkey";
            columns: ["checklist_item_id"];
            isOneToOne: false;
            referencedRelation: "checklist_items";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "checklist_resoluciones_evidencia_documento_id_fkey";
            columns: ["evidencia_documento_id"];
            isOneToOne: false;
            referencedRelation: "documentos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "checklist_resoluciones_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
        ];
      };
      checklists_inventario: {
        Row: {
          acta_documento_id: string | null;
          alcance: NonNullable<Json>;
          created_at: string;
          created_by: string | null;
          diferencias: number;
          estado: Database["public"]["Enums"]["estado_checklist"];
          fecha_cierre: string | null;
          fecha_inicio: string;
          id: string;
          local_id: string;
          nombre: string;
          observaciones: string | null;
          responsable_id: string | null;
          total_contado: number;
          total_esperado: number;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          acta_documento_id?: string | null;
          alcance?: NonNullable<Json>;
          created_at?: string;
          created_by?: string | null;
          diferencias?: number;
          estado?: Database["public"]["Enums"]["estado_checklist"];
          fecha_cierre?: string | null;
          fecha_inicio?: string;
          id?: string;
          local_id: string;
          nombre: string;
          observaciones?: string | null;
          responsable_id?: string | null;
          total_contado?: number;
          total_esperado?: number;
          updated_at?: string;
        };
        Update: {
          acta_documento_id?: string | null;
          alcance?: NonNullable<Json>;
          created_at?: string;
          created_by?: string | null;
          diferencias?: number;
          estado?: Database["public"]["Enums"]["estado_checklist"];
          fecha_cierre?: string | null;
          fecha_inicio?: string;
          id?: string;
          local_id?: string;
          nombre?: string;
          observaciones?: string | null;
          responsable_id?: string | null;
          total_contado?: number;
          total_esperado?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "checklists_inventario_acta_documento_id_fkey";
            columns: ["acta_documento_id"];
            isOneToOne: false;
            referencedRelation: "documentos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "checklists_inventario_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "checklists_inventario_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "checklists_inventario_responsable_id_fkey";
            columns: ["responsable_id"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
        ];
      };
      cliente_autorizaciones: {
        Row: {
          autorizado_en: string;
          cliente_id: string;
          created_by: string | null;
          evidencia_documento_id: string | null;
          id: string;
          local_id: string;
          medio: string;
          revocado_en: string | null;
          version_politica: string;
        };
        ComputedFields: never;
        Insert: {
          autorizado_en?: string;
          cliente_id: string;
          created_by?: string | null;
          evidencia_documento_id?: string | null;
          id?: string;
          local_id: string;
          medio: string;
          revocado_en?: string | null;
          version_politica: string;
        };
        Update: {
          autorizado_en?: string;
          cliente_id?: string;
          created_by?: string | null;
          evidencia_documento_id?: string | null;
          id?: string;
          local_id?: string;
          medio?: string;
          revocado_en?: string | null;
          version_politica?: string;
        };
        Relationships: [
          {
            foreignKeyName: "cliente_autorizaciones_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "cliente_autorizaciones_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "vw_clientes_colaborador";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "cliente_autorizaciones_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "cliente_autorizaciones_evidencia_documento_id_fkey";
            columns: ["evidencia_documento_id"];
            isOneToOne: false;
            referencedRelation: "documentos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "cliente_autorizaciones_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
        ];
      };
      cliente_contactos: {
        Row: {
          cliente_id: string;
          created_at: string;
          email: string | null;
          es_principal: boolean;
          id: string;
          local_id: string;
          nombre: string;
          parentesco: string | null;
          telefono: string | null;
        };
        ComputedFields: never;
        Insert: {
          cliente_id: string;
          created_at?: string;
          email?: string | null;
          es_principal?: boolean;
          id?: string;
          local_id: string;
          nombre: string;
          parentesco?: string | null;
          telefono?: string | null;
        };
        Update: {
          cliente_id?: string;
          created_at?: string;
          email?: string | null;
          es_principal?: boolean;
          id?: string;
          local_id?: string;
          nombre?: string;
          parentesco?: string | null;
          telefono?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "cliente_contactos_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "cliente_contactos_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "vw_clientes_colaborador";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "cliente_contactos_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
        ];
      };
      cliente_notas: {
        Row: {
          cliente_id: string;
          created_at: string;
          created_by: string | null;
          etiqueta: string | null;
          id: string;
          local_id: string;
          nota: string;
        };
        ComputedFields: never;
        Insert: {
          cliente_id: string;
          created_at?: string;
          created_by?: string | null;
          etiqueta?: string | null;
          id?: string;
          local_id: string;
          nota: string;
        };
        Update: {
          cliente_id?: string;
          created_at?: string;
          created_by?: string | null;
          etiqueta?: string | null;
          id?: string;
          local_id?: string;
          nota?: string;
        };
        Relationships: [
          {
            foreignKeyName: "cliente_notas_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "cliente_notas_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "vw_clientes_colaborador";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "cliente_notas_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "cliente_notas_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
        ];
      };
      clientes: {
        Row: {
          apellidos: string | null;
          autorizacion_datos: boolean;
          ciudad: string | null;
          created_at: string;
          created_by: string | null;
          departamento: string | null;
          direccion: string | null;
          documento: string;
          email: string | null;
          estado: Database["public"]["Enums"]["estado_cliente"];
          fecha_autorizacion: string | null;
          fecha_nacimiento: string | null;
          id: string;
          local_id: string;
          nombres: string | null;
          razon_social: string | null;
          telefono: string | null;
          telefono_alt: string | null;
          tipo_cliente: Database["public"]["Enums"]["tipo_cliente"];
          tipo_documento: Database["public"]["Enums"]["tipo_documento"];
          updated_at: string;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          apellidos?: string | null;
          autorizacion_datos?: boolean;
          ciudad?: string | null;
          created_at?: string;
          created_by?: string | null;
          departamento?: string | null;
          direccion?: string | null;
          documento: string;
          email?: string | null;
          estado?: Database["public"]["Enums"]["estado_cliente"];
          fecha_autorizacion?: string | null;
          fecha_nacimiento?: string | null;
          id?: string;
          local_id: string;
          nombres?: string | null;
          razon_social?: string | null;
          telefono?: string | null;
          telefono_alt?: string | null;
          tipo_cliente?: Database["public"]["Enums"]["tipo_cliente"];
          tipo_documento: Database["public"]["Enums"]["tipo_documento"];
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: {
          apellidos?: string | null;
          autorizacion_datos?: boolean;
          ciudad?: string | null;
          created_at?: string;
          created_by?: string | null;
          departamento?: string | null;
          direccion?: string | null;
          documento?: string;
          email?: string | null;
          estado?: Database["public"]["Enums"]["estado_cliente"];
          fecha_autorizacion?: string | null;
          fecha_nacimiento?: string | null;
          id?: string;
          local_id?: string;
          nombres?: string | null;
          razon_social?: string | null;
          telefono?: string | null;
          telefono_alt?: string | null;
          tipo_cliente?: Database["public"]["Enums"]["tipo_cliente"];
          tipo_documento?: Database["public"]["Enums"]["tipo_documento"];
          updated_at?: string;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "clientes_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "clientes_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "clientes_updated_by_fkey";
            columns: ["updated_by"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
        ];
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
      movimientos_inventario: {
        Row: {
          articulo_id: string;
          cantidad: number;
          created_at: string;
          created_by: string | null;
          estado_anterior:
            Database["public"]["Enums"]["estado_articulo"] | null;
          estado_nuevo: Database["public"]["Enums"]["estado_articulo"] | null;
          fecha_efectiva: string;
          id: string;
          local_id: string;
          observacion: string | null;
          origen_id: string | null;
          origen_tipo: string | null;
          tipo: Database["public"]["Enums"]["tipo_movimiento_inventario"];
        };
        ComputedFields: never;
        Insert: {
          articulo_id: string;
          cantidad?: number;
          created_at?: string;
          created_by?: string | null;
          estado_anterior?:
            Database["public"]["Enums"]["estado_articulo"] | null;
          estado_nuevo?: Database["public"]["Enums"]["estado_articulo"] | null;
          fecha_efectiva?: string;
          id?: string;
          local_id: string;
          observacion?: string | null;
          origen_id?: string | null;
          origen_tipo?: string | null;
          tipo: Database["public"]["Enums"]["tipo_movimiento_inventario"];
        };
        Update: {
          articulo_id?: string;
          cantidad?: number;
          created_at?: string;
          created_by?: string | null;
          estado_anterior?:
            Database["public"]["Enums"]["estado_articulo"] | null;
          estado_nuevo?: Database["public"]["Enums"]["estado_articulo"] | null;
          fecha_efectiva?: string;
          id?: string;
          local_id?: string;
          observacion?: string | null;
          origen_id?: string | null;
          origen_tipo?: string | null;
          tipo?: Database["public"]["Enums"]["tipo_movimiento_inventario"];
        };
        Relationships: [
          {
            foreignKeyName: "movimientos_inventario_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: false;
            referencedRelation: "articulos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "movimientos_inventario_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: false;
            referencedRelation: "vw_articulos_colaborador";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "movimientos_inventario_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "movimientos_inventario_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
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
      precio_historial: {
        Row: {
          articulo_id: string;
          created_at: string;
          created_by: string | null;
          id: string;
          local_id: string;
          motivo: string | null;
          precio: number;
          vigente_desde: string;
          vigente_hasta: string | null;
        };
        ComputedFields: never;
        Insert: {
          articulo_id: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          local_id: string;
          motivo?: string | null;
          precio: number;
          vigente_desde?: string;
          vigente_hasta?: string | null;
        };
        Update: {
          articulo_id?: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          local_id?: string;
          motivo?: string | null;
          precio?: number;
          vigente_desde?: string;
          vigente_hasta?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "precio_historial_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: false;
            referencedRelation: "articulos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "precio_historial_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: false;
            referencedRelation: "vw_articulos_colaborador";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "precio_historial_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "precio_historial_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
        ];
      };
      vehiculos: {
        Row: {
          articulo_id: string;
          chasis: string | null;
          cilindraje: number | null;
          color: string | null;
          created_at: string;
          documento_propietario: string | null;
          limitaciones: string | null;
          linea: string | null;
          local_id: string;
          marca: string | null;
          modelo_anio: number | null;
          motor: string | null;
          placa: string;
          prenda: boolean;
          propietario_registral: string | null;
          soat_vencimiento: string | null;
          tecnomecanica_vencimiento: string | null;
          tipo: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          articulo_id: string;
          chasis?: string | null;
          cilindraje?: number | null;
          color?: string | null;
          created_at?: string;
          documento_propietario?: string | null;
          limitaciones?: string | null;
          linea?: string | null;
          local_id: string;
          marca?: string | null;
          modelo_anio?: number | null;
          motor?: string | null;
          placa: string;
          prenda?: boolean;
          propietario_registral?: string | null;
          soat_vencimiento?: string | null;
          tecnomecanica_vencimiento?: string | null;
          tipo?: string;
          updated_at?: string;
        };
        Update: {
          articulo_id?: string;
          chasis?: string | null;
          cilindraje?: number | null;
          color?: string | null;
          created_at?: string;
          documento_propietario?: string | null;
          limitaciones?: string | null;
          linea?: string | null;
          local_id?: string;
          marca?: string | null;
          modelo_anio?: number | null;
          motor?: string | null;
          placa?: string;
          prenda?: boolean;
          propietario_registral?: string | null;
          soat_vencimiento?: string | null;
          tecnomecanica_vencimiento?: string | null;
          tipo?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "vehiculos_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: true;
            referencedRelation: "articulos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "vehiculos_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: true;
            referencedRelation: "vw_articulos_colaborador";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "vehiculos_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      vw_articulos_colaborador: {
        Row: {
          anio: number | null;
          categoria_id: string;
          codigo_interno: string;
          color: string | null;
          condicion: Database["public"]["Enums"]["condicion_articulo"];
          created_at: string;
          descripcion: string;
          estado: Database["public"]["Enums"]["estado_articulo"];
          fecha_ingreso: string;
          id: string;
          linea: string | null;
          local_id: string;
          marca: string | null;
          modelo: string | null;
          observaciones: string | null;
          placa: string | null;
          precio_venta: number;
          propiedad: Database["public"]["Enums"]["propiedad_articulo"];
          publicado_para_venta: boolean;
          serial: string | null;
          ubicacion: string | null;
          updated_at: string;
          valor_avaluo: number;
        };
        ComputedFields: never;
        Insert: {
          anio?: number | null;
          categoria_id?: string | null;
          codigo_interno?: string | null;
          color?: string | null;
          condicion?: Database["public"]["Enums"]["condicion_articulo"] | null;
          created_at?: string | null;
          descripcion?: string | null;
          estado?: Database["public"]["Enums"]["estado_articulo"] | null;
          fecha_ingreso?: string | null;
          id?: string | null;
          linea?: string | null;
          local_id?: string | null;
          marca?: string | null;
          modelo?: string | null;
          observaciones?: string | null;
          placa?: string | null;
          precio_venta?: number | null;
          propiedad?: Database["public"]["Enums"]["propiedad_articulo"] | null;
          publicado_para_venta?: boolean | null;
          serial?: string | null;
          ubicacion?: string | null;
          updated_at?: string | null;
          valor_avaluo?: number | null;
        };
        Update: {
          anio?: number | null;
          categoria_id?: string | null;
          codigo_interno?: string | null;
          color?: string | null;
          condicion?: Database["public"]["Enums"]["condicion_articulo"] | null;
          created_at?: string | null;
          descripcion?: string | null;
          estado?: Database["public"]["Enums"]["estado_articulo"] | null;
          fecha_ingreso?: string | null;
          id?: string | null;
          linea?: string | null;
          local_id?: string | null;
          marca?: string | null;
          modelo?: string | null;
          observaciones?: string | null;
          placa?: string | null;
          precio_venta?: number | null;
          propiedad?: Database["public"]["Enums"]["propiedad_articulo"] | null;
          publicado_para_venta?: boolean | null;
          serial?: string | null;
          ubicacion?: string | null;
          updated_at?: string | null;
          valor_avaluo?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "articulos_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fk_articulos_categoria";
            columns: ["local_id", "categoria_id"];
            isOneToOne: false;
            referencedRelation: "categorias_articulo";
            referencedColumns: ["local_id", "id"];
          },
        ];
      };
      vw_clientes_colaborador: {
        Row: {
          apellidos: string | null;
          autorizacion_datos: boolean;
          ciudad: string | null;
          created_at: string;
          departamento: string | null;
          direccion: string | null;
          documento: string;
          email: string | null;
          estado: Database["public"]["Enums"]["estado_cliente"];
          fecha_autorizacion: string | null;
          fecha_nacimiento: string | null;
          id: string;
          local_id: string;
          nombres: string | null;
          razon_social: string | null;
          telefono: string | null;
          telefono_alt: string | null;
          tipo_cliente: Database["public"]["Enums"]["tipo_cliente"];
          tipo_documento: Database["public"]["Enums"]["tipo_documento"];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          apellidos?: string | null;
          autorizacion_datos?: boolean | null;
          ciudad?: string | null;
          created_at?: string | null;
          departamento?: string | null;
          direccion?: string | null;
          documento?: string | null;
          email?: string | null;
          estado?: Database["public"]["Enums"]["estado_cliente"] | null;
          fecha_autorizacion?: string | null;
          fecha_nacimiento?: string | null;
          id?: string | null;
          local_id?: string | null;
          nombres?: string | null;
          razon_social?: string | null;
          telefono?: string | null;
          telefono_alt?: string | null;
          tipo_cliente?: Database["public"]["Enums"]["tipo_cliente"] | null;
          tipo_documento?: Database["public"]["Enums"]["tipo_documento"] | null;
          updated_at?: string | null;
        };
        Update: {
          apellidos?: string | null;
          autorizacion_datos?: boolean | null;
          ciudad?: string | null;
          created_at?: string | null;
          departamento?: string | null;
          direccion?: string | null;
          documento?: string | null;
          email?: string | null;
          estado?: Database["public"]["Enums"]["estado_cliente"] | null;
          fecha_autorizacion?: string | null;
          fecha_nacimiento?: string | null;
          id?: string | null;
          local_id?: string | null;
          nombres?: string | null;
          razon_social?: string | null;
          telefono?: string | null;
          telefono_alt?: string | null;
          tipo_cliente?: Database["public"]["Enums"]["tipo_cliente"] | null;
          tipo_documento?: Database["public"]["Enums"]["tipo_documento"] | null;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "clientes_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Functions: {
      current_aal: { Args: Record<PropertyKey, never>; Returns: string };
      current_activo: { Args: Record<PropertyKey, never>; Returns: boolean };
      current_local_id: { Args: Record<PropertyKey, never>; Returns: string };
      current_rol: { Args: Record<PropertyKey, never>; Returns: string };
      custom_access_token_hook: { Args: { event: Json }; Returns: Json };
      fn_abrir_checklist: {
        Args: { p_alcance?: Json; p_nombre: string };
        Returns: string;
      };
      fn_actualizar_articulo: {
        Args: {
          p_anio?: number;
          p_articulo_id: string;
          p_color?: string;
          p_condicion?: Database["public"]["Enums"]["condicion_articulo"];
          p_descripcion?: string;
          p_linea?: string;
          p_marca?: string;
          p_modelo?: string;
          p_observaciones?: string;
          p_placa?: string;
          p_serial?: string;
          p_ubicacion?: string;
          p_valor_avaluo?: number;
        };
        Returns: undefined;
      };
      fn_actualizar_categoria: {
        Args: {
          p_activo?: boolean;
          p_categoria_id: string;
          p_nombre?: string;
          p_padre_id?: string;
          p_requiere_placa?: boolean;
          p_requiere_serial?: boolean;
          p_requiere_soat?: boolean;
          p_requiere_tecnomecanica?: boolean;
          p_requiere_traspaso?: boolean;
          p_tipo_control?: Database["public"]["Enums"]["tipo_control_categoria"];
        };
        Returns: undefined;
      };
      fn_actualizar_cliente: {
        Args: {
          p_apellidos?: string;
          p_ciudad?: string;
          p_cliente_id: string;
          p_departamento?: string;
          p_direccion?: string;
          p_email?: string;
          p_estado?: Database["public"]["Enums"]["estado_cliente"];
          p_fecha_nacimiento?: string;
          p_nombres?: string;
          p_razon_social?: string;
          p_telefono?: string;
          p_telefono_alt?: string;
          p_tipo_cliente?: Database["public"]["Enums"]["tipo_cliente"];
        };
        Returns: undefined;
      };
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
      fn_actualizar_precio: {
        Args: { p_articulo_id: string; p_motivo?: string; p_precio: number };
        Returns: undefined;
      };
      fn_actualizar_vehiculo: {
        Args: {
          p_articulo_id: string;
          p_chasis?: string;
          p_cilindraje?: number;
          p_documento_propietario?: string;
          p_limitaciones?: string;
          p_motor?: string;
          p_placa: string;
          p_prenda?: boolean;
          p_propietario_registral?: string;
          p_soat_vencimiento?: string;
          p_tecnomecanica_vencimiento?: string;
          p_tipo?: string;
        };
        Returns: undefined;
      };
      fn_agregar_contacto_cliente: {
        Args: {
          p_cliente_id: string;
          p_email?: string;
          p_es_principal?: boolean;
          p_nombre: string;
          p_parentesco?: string;
          p_telefono?: string;
        };
        Returns: string;
      };
      fn_agregar_nota_cliente: {
        Args: { p_cliente_id: string; p_etiqueta?: string; p_nota: string };
        Returns: string;
      };
      fn_ajustar_inventario: {
        Args: {
          p_articulo_id: string;
          p_motivo: string;
          p_nuevo_estado?: Database["public"]["Enums"]["estado_articulo"];
          p_tipo: Database["public"]["Enums"]["tipo_movimiento_inventario"];
        };
        Returns: string;
      };
      fn_auditoria_asegurar_particion: {
        Args: { p_mes: string };
        Returns: string;
      };
      fn_bootstrap_superadmin: {
        Args: { p_apellidos: string; p_nombres: string; p_user_id: string };
        Returns: string;
      };
      fn_buscar_cliente_documento: {
        Args: {
          p_documento: string;
          p_tipo_documento: Database["public"]["Enums"]["tipo_documento"];
        };
        Returns: string;
      };
      fn_cerrar_checklist: {
        Args: { p_checklist_id: string; p_observaciones?: string };
        Returns: undefined;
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
      fn_contar_item: {
        Args: {
          p_articulo_id: string;
          p_checklist_id: string;
          p_estado: Database["public"]["Enums"]["estado_item_checklist"];
          p_observacion?: string;
        };
        Returns: undefined;
      };
      fn_crear_articulo: {
        Args: {
          p_anio?: number;
          p_categoria_id: string;
          p_color?: string;
          p_condicion?: Database["public"]["Enums"]["condicion_articulo"];
          p_descripcion: string;
          p_fecha_ingreso?: string;
          p_linea?: string;
          p_marca?: string;
          p_modelo?: string;
          p_observaciones?: string;
          p_placa?: string;
          p_precio_venta?: number;
          p_serial?: string;
          p_ubicacion?: string;
          p_valor_avaluo?: number;
          p_vehiculo?: Json;
        };
        Returns: string;
      };
      fn_crear_categoria: {
        Args: {
          p_nombre: string;
          p_padre_id?: string;
          p_requiere_placa?: boolean;
          p_requiere_serial?: boolean;
          p_requiere_soat?: boolean;
          p_requiere_tecnomecanica?: boolean;
          p_requiere_traspaso?: boolean;
          p_tipo_control?: Database["public"]["Enums"]["tipo_control_categoria"];
        };
        Returns: string;
      };
      fn_crear_cliente: {
        Args: {
          p_apellidos?: string;
          p_autorizacion_datos?: boolean;
          p_ciudad?: string;
          p_departamento?: string;
          p_direccion?: string;
          p_documento: string;
          p_email?: string;
          p_fecha_nacimiento?: string;
          p_nombres?: string;
          p_razon_social?: string;
          p_telefono?: string;
          p_telefono_alt?: string;
          p_tipo_cliente?: Database["public"]["Enums"]["tipo_cliente"];
          p_tipo_documento: Database["public"]["Enums"]["tipo_documento"];
        };
        Returns: string;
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
      fn_registrar_autorizacion_cliente: {
        Args: {
          p_cliente_id: string;
          p_evidencia_documento_id?: string;
          p_medio: string;
          p_version_politica: string;
        };
        Returns: string;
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
      fn_resolver_diferencia: {
        Args: {
          p_accion: string;
          p_evidencia_documento_id?: string;
          p_item_id: string;
          p_motivo: string;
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
      condicion_articulo: "nuevo" | "usado" | "reparado" | "para_repuestos";
      estado_articulo:
        | "disponible"
        | "reservado"
        | "en_empeno"
        | "en_custodia"
        | "financiado"
        | "vendido_pendiente_entrega"
        | "entregado"
        | "devuelto"
        | "adjudicado"
        | "en_reparacion"
        | "dado_de_baja";
      estado_checklist: "abierto" | "en_conteo" | "cerrado" | "anulado";
      estado_cliente: "activo" | "inactivo" | "bloqueado";
      estado_item_checklist:
        | "pendiente"
        | "ok"
        | "faltante"
        | "sobrante"
        | "ubicacion_distinta"
        | "danado";
      estado_local: "activo" | "suspendido" | "archivado";
      propiedad_articulo: "propio" | "garantia";
      rol_usuario: "superadmin" | "administrador" | "colaborador" | "auditor";
      tipo_cliente:
        "comprador" | "vendedor" | "empenante" | "ahorrador" | "mixto";
      tipo_control_categoria: "general" | "serializado" | "vehiculo";
      tipo_documento: "CC" | "CE" | "NIT" | "pasaporte" | "TI" | "otro";
      tipo_movimiento_inventario:
        | "entrada"
        | "salida"
        | "ajuste"
        | "transferencia"
        | "devolucion"
        | "baja"
        | "custodia"
        | "rescate"
        | "adjudicacion";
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
      condicion_articulo: ["nuevo", "usado", "reparado", "para_repuestos"],
      estado_articulo: [
        "disponible",
        "reservado",
        "en_empeno",
        "en_custodia",
        "financiado",
        "vendido_pendiente_entrega",
        "entregado",
        "devuelto",
        "adjudicado",
        "en_reparacion",
        "dado_de_baja",
      ],
      estado_checklist: ["abierto", "en_conteo", "cerrado", "anulado"],
      estado_cliente: ["activo", "inactivo", "bloqueado"],
      estado_item_checklist: [
        "pendiente",
        "ok",
        "faltante",
        "sobrante",
        "ubicacion_distinta",
        "danado",
      ],
      estado_local: ["activo", "suspendido", "archivado"],
      propiedad_articulo: ["propio", "garantia"],
      rol_usuario: ["superadmin", "administrador", "colaborador", "auditor"],
      tipo_cliente: [
        "comprador",
        "vendedor",
        "empenante",
        "ahorrador",
        "mixto",
      ],
      tipo_control_categoria: ["general", "serializado", "vehiculo"],
      tipo_documento: ["CC", "CE", "NIT", "pasaporte", "TI", "otro"],
      tipo_movimiento_inventario: [
        "entrada",
        "salida",
        "ajuste",
        "transferencia",
        "devolucion",
        "baja",
        "custodia",
        "rescate",
        "adjudicacion",
      ],
    },
  },
} as const;
