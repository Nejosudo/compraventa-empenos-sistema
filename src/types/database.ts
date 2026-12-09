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
      ahorro_aplicaciones: {
        Row: {
          anulado: boolean;
          anulado_en: string | null;
          anulado_por: string | null;
          created_at: string;
          created_by: string | null;
          fecha: string;
          financiamiento_id: string | null;
          id: string;
          idempotency_key: string | null;
          local_id: string;
          monto_aplicado: number;
          motivo_anulacion: string | null;
          plan_id: string;
          venta_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          anulado?: boolean;
          anulado_en?: string | null;
          anulado_por?: string | null;
          created_at?: string;
          created_by?: string | null;
          fecha?: string;
          financiamiento_id?: string | null;
          id?: string;
          idempotency_key?: string | null;
          local_id: string;
          monto_aplicado: number;
          motivo_anulacion?: string | null;
          plan_id: string;
          venta_id?: string | null;
        };
        Update: {
          anulado?: boolean;
          anulado_en?: string | null;
          anulado_por?: string | null;
          created_at?: string;
          created_by?: string | null;
          fecha?: string;
          financiamiento_id?: string | null;
          id?: string;
          idempotency_key?: string | null;
          local_id?: string;
          monto_aplicado?: number;
          motivo_anulacion?: string | null;
          plan_id?: string;
          venta_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "ahorro_aplicaciones_anulado_por_fkey";
            columns: ["anulado_por"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ahorro_aplicaciones_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ahorro_aplicaciones_financiamiento_id_fkey";
            columns: ["financiamiento_id"];
            isOneToOne: false;
            referencedRelation: "financiamientos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ahorro_aplicaciones_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ahorro_aplicaciones_plan_id_fkey";
            columns: ["plan_id"];
            isOneToOne: false;
            referencedRelation: "planes_ahorro";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ahorro_aplicaciones_venta_id_fkey";
            columns: ["venta_id"];
            isOneToOne: false;
            referencedRelation: "ventas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ahorro_aplicaciones_venta_id_fkey";
            columns: ["venta_id"];
            isOneToOne: false;
            referencedRelation: "vw_ventas_colaborador";
            referencedColumns: ["id"];
          },
        ];
      };
      ahorro_movimientos: {
        Row: {
          anulado: boolean;
          anulado_en: string | null;
          anulado_por: string | null;
          caja_movimiento_id: string | null;
          created_at: string;
          created_by: string | null;
          fecha_efectiva: string;
          id: string;
          idempotency_key: string | null;
          local_id: string;
          metodo_pago: Database["public"]["Enums"]["metodo_pago"] | null;
          monto: number;
          motivo_anulacion: string | null;
          neto_pagado: number;
          observacion: string | null;
          penalidad: number;
          plan_id: string;
          recibo: string | null;
          referencia: string | null;
          tipo: Database["public"]["Enums"]["tipo_movimiento_ahorro"];
        };
        ComputedFields: never;
        Insert: {
          anulado?: boolean;
          anulado_en?: string | null;
          anulado_por?: string | null;
          caja_movimiento_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          fecha_efectiva?: string;
          id?: string;
          idempotency_key?: string | null;
          local_id: string;
          metodo_pago?: Database["public"]["Enums"]["metodo_pago"] | null;
          monto: number;
          motivo_anulacion?: string | null;
          neto_pagado?: number;
          observacion?: string | null;
          penalidad?: number;
          plan_id: string;
          recibo?: string | null;
          referencia?: string | null;
          tipo: Database["public"]["Enums"]["tipo_movimiento_ahorro"];
        };
        Update: {
          anulado?: boolean;
          anulado_en?: string | null;
          anulado_por?: string | null;
          caja_movimiento_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          fecha_efectiva?: string;
          id?: string;
          idempotency_key?: string | null;
          local_id?: string;
          metodo_pago?: Database["public"]["Enums"]["metodo_pago"] | null;
          monto?: number;
          motivo_anulacion?: string | null;
          neto_pagado?: number;
          observacion?: string | null;
          penalidad?: number;
          plan_id?: string;
          recibo?: string | null;
          referencia?: string | null;
          tipo?: Database["public"]["Enums"]["tipo_movimiento_ahorro"];
        };
        Relationships: [
          {
            foreignKeyName: "ahorro_movimientos_anulado_por_fkey";
            columns: ["anulado_por"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ahorro_movimientos_caja_movimiento_id_fkey";
            columns: ["caja_movimiento_id"];
            isOneToOne: false;
            referencedRelation: "caja_movimientos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ahorro_movimientos_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ahorro_movimientos_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ahorro_movimientos_plan_id_fkey";
            columns: ["plan_id"];
            isOneToOne: false;
            referencedRelation: "planes_ahorro";
            referencedColumns: ["id"];
          },
        ];
      };
      alertas: {
        Row: {
          created_at: string;
          datos: NonNullable<Json>;
          entidad_id: string;
          entidad_tipo: string;
          estado: string;
          id: string;
          justificacion: string | null;
          local_id: string;
          mensaje: string;
          resuelta_en: string | null;
          resuelto_por: string | null;
          revisada_en: string | null;
          revisada_por: string | null;
          severidad: string;
          tipo: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          datos?: NonNullable<Json>;
          entidad_id: string;
          entidad_tipo: string;
          estado?: string;
          id?: string;
          justificacion?: string | null;
          local_id: string;
          mensaje: string;
          resuelta_en?: string | null;
          resuelto_por?: string | null;
          revisada_en?: string | null;
          revisada_por?: string | null;
          severidad?: string;
          tipo: string;
        };
        Update: {
          created_at?: string;
          datos?: NonNullable<Json>;
          entidad_id?: string;
          entidad_tipo?: string;
          estado?: string;
          id?: string;
          justificacion?: string | null;
          local_id?: string;
          mensaje?: string;
          resuelta_en?: string | null;
          resuelto_por?: string | null;
          revisada_en?: string | null;
          revisada_por?: string | null;
          severidad?: string;
          tipo?: string;
        };
        Relationships: [
          {
            foreignKeyName: "alertas_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "alertas_resuelto_por_fkey";
            columns: ["resuelto_por"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "alertas_revisada_por_fkey";
            columns: ["revisada_por"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
        ];
      };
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
            foreignKeyName: "articulo_bloqueos_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: true;
            referencedRelation: "vw_articulos_comprables";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "articulo_bloqueos_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: true;
            referencedRelation: "vw_articulos_vendibles";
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
      caja_movimientos: {
        Row: {
          afecta_caja: boolean;
          anulado: boolean;
          anulado_en: string | null;
          anulado_por: string | null;
          categoria: Database["public"]["Enums"]["categoria_caja"];
          comprobante_documento_id: string | null;
          created_at: string;
          created_by: string | null;
          descripcion: string;
          fecha_efectiva: string;
          id: string;
          idempotency_key: string | null;
          local_id: string;
          metodo_pago: Database["public"]["Enums"]["metodo_pago"];
          monto: number;
          motivo_anulacion: string | null;
          origen_id: string | null;
          origen_tipo: string | null;
          sesion_id: string;
          tipo: Database["public"]["Enums"]["tipo_movimiento_caja"];
        };
        ComputedFields: never;
        Insert: {
          afecta_caja?: boolean;
          anulado?: boolean;
          anulado_en?: string | null;
          anulado_por?: string | null;
          categoria: Database["public"]["Enums"]["categoria_caja"];
          comprobante_documento_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          descripcion: string;
          fecha_efectiva?: string;
          id?: string;
          idempotency_key?: string | null;
          local_id: string;
          metodo_pago: Database["public"]["Enums"]["metodo_pago"];
          monto: number;
          motivo_anulacion?: string | null;
          origen_id?: string | null;
          origen_tipo?: string | null;
          sesion_id: string;
          tipo: Database["public"]["Enums"]["tipo_movimiento_caja"];
        };
        Update: {
          afecta_caja?: boolean;
          anulado?: boolean;
          anulado_en?: string | null;
          anulado_por?: string | null;
          categoria?: Database["public"]["Enums"]["categoria_caja"];
          comprobante_documento_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          descripcion?: string;
          fecha_efectiva?: string;
          id?: string;
          idempotency_key?: string | null;
          local_id?: string;
          metodo_pago?: Database["public"]["Enums"]["metodo_pago"];
          monto?: number;
          motivo_anulacion?: string | null;
          origen_id?: string | null;
          origen_tipo?: string | null;
          sesion_id?: string;
          tipo?: Database["public"]["Enums"]["tipo_movimiento_caja"];
        };
        Relationships: [
          {
            foreignKeyName: "caja_movimientos_anulado_por_fkey";
            columns: ["anulado_por"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "caja_movimientos_comprobante_documento_id_fkey";
            columns: ["comprobante_documento_id"];
            isOneToOne: false;
            referencedRelation: "documentos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "caja_movimientos_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "caja_movimientos_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "caja_movimientos_sesion_id_fkey";
            columns: ["sesion_id"];
            isOneToOne: false;
            referencedRelation: "caja_sesiones";
            referencedColumns: ["id"];
          },
        ];
      };
      caja_sesiones: {
        Row: {
          abierta_por: string | null;
          acta_documento_id: string | null;
          cerrada_por: string | null;
          created_at: string;
          diferencia: number | null;
          estado: Database["public"]["Enums"]["estado_caja"];
          fecha: string;
          fecha_apertura: string;
          fecha_cierre: string | null;
          id: string;
          justificacion_apertura: string | null;
          local_id: string;
          observaciones: string | null;
          saldo_apertura: number;
          saldo_contado: number | null;
          saldo_esperado: number | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          abierta_por?: string | null;
          acta_documento_id?: string | null;
          cerrada_por?: string | null;
          created_at?: string;
          diferencia?: number | null;
          estado?: Database["public"]["Enums"]["estado_caja"];
          fecha?: string;
          fecha_apertura?: string;
          fecha_cierre?: string | null;
          id?: string;
          justificacion_apertura?: string | null;
          local_id: string;
          observaciones?: string | null;
          saldo_apertura?: number;
          saldo_contado?: number | null;
          saldo_esperado?: number | null;
          updated_at?: string;
        };
        Update: {
          abierta_por?: string | null;
          acta_documento_id?: string | null;
          cerrada_por?: string | null;
          created_at?: string;
          diferencia?: number | null;
          estado?: Database["public"]["Enums"]["estado_caja"];
          fecha?: string;
          fecha_apertura?: string;
          fecha_cierre?: string | null;
          id?: string;
          justificacion_apertura?: string | null;
          local_id?: string;
          observaciones?: string | null;
          saldo_apertura?: number;
          saldo_contado?: number | null;
          saldo_esperado?: number | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "caja_sesiones_abierta_por_fkey";
            columns: ["abierta_por"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "caja_sesiones_acta_documento_id_fkey";
            columns: ["acta_documento_id"];
            isOneToOne: false;
            referencedRelation: "documentos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "caja_sesiones_cerrada_por_fkey";
            columns: ["cerrada_por"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "caja_sesiones_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
        ];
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
            foreignKeyName: "checklist_items_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: false;
            referencedRelation: "vw_articulos_comprables";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "checklist_items_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: false;
            referencedRelation: "vw_articulos_vendibles";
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
      compra_inversiones: {
        Row: {
          anulado: boolean;
          anulado_en: string | null;
          anulado_por: string | null;
          articulo_id: string;
          caja_movimiento_id: string | null;
          compra_id: string;
          created_at: string;
          created_by: string | null;
          descripcion: string;
          fecha_efectiva: string;
          id: string;
          local_id: string;
          metodo_pago: Database["public"]["Enums"]["metodo_pago"] | null;
          monto: number;
          motivo_anulacion: string | null;
          soporte_documento_id: string | null;
          tipo: string;
        };
        ComputedFields: never;
        Insert: {
          anulado?: boolean;
          anulado_en?: string | null;
          anulado_por?: string | null;
          articulo_id: string;
          caja_movimiento_id?: string | null;
          compra_id: string;
          created_at?: string;
          created_by?: string | null;
          descripcion: string;
          fecha_efectiva?: string;
          id?: string;
          local_id: string;
          metodo_pago?: Database["public"]["Enums"]["metodo_pago"] | null;
          monto: number;
          motivo_anulacion?: string | null;
          soporte_documento_id?: string | null;
          tipo: string;
        };
        Update: {
          anulado?: boolean;
          anulado_en?: string | null;
          anulado_por?: string | null;
          articulo_id?: string;
          caja_movimiento_id?: string | null;
          compra_id?: string;
          created_at?: string;
          created_by?: string | null;
          descripcion?: string;
          fecha_efectiva?: string;
          id?: string;
          local_id?: string;
          metodo_pago?: Database["public"]["Enums"]["metodo_pago"] | null;
          monto?: number;
          motivo_anulacion?: string | null;
          soporte_documento_id?: string | null;
          tipo?: string;
        };
        Relationships: [
          {
            foreignKeyName: "compra_inversiones_anulado_por_fkey";
            columns: ["anulado_por"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "compra_inversiones_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: false;
            referencedRelation: "articulos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "compra_inversiones_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: false;
            referencedRelation: "vw_articulos_colaborador";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "compra_inversiones_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: false;
            referencedRelation: "vw_articulos_comprables";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "compra_inversiones_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: false;
            referencedRelation: "vw_articulos_vendibles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "compra_inversiones_caja_movimiento_id_fkey";
            columns: ["caja_movimiento_id"];
            isOneToOne: false;
            referencedRelation: "caja_movimientos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "compra_inversiones_compra_id_fkey";
            columns: ["compra_id"];
            isOneToOne: false;
            referencedRelation: "compras";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "compra_inversiones_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "compra_inversiones_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "compra_inversiones_soporte_documento_id_fkey";
            columns: ["soporte_documento_id"];
            isOneToOne: false;
            referencedRelation: "documentos";
            referencedColumns: ["id"];
          },
        ];
      };
      compras: {
        Row: {
          anulado: boolean;
          anulado_en: string | null;
          anulado_por: string | null;
          articulo_id: string;
          cliente_id: string;
          comprobante_documento_id: string | null;
          con_traspaso: boolean;
          costo_traspaso: number;
          created_at: string;
          created_by: string | null;
          estado: Database["public"]["Enums"]["estado_compra"];
          estado_verificacion: Database["public"]["Enums"]["estado_verificacion_pago"];
          fecha_efectiva: string;
          id: string;
          idempotency_key: string | null;
          local_id: string;
          metodo_pago: Database["public"]["Enums"]["metodo_pago"];
          motivo_anulacion: string | null;
          nota_traspaso: string | null;
          nota_verificacion: string | null;
          numero: string;
          observaciones: string | null;
          precio_compra: number;
          referencia: string | null;
          soporte_documento_id: string | null;
          verificado_en: string | null;
          verificado_por: string | null;
        };
        ComputedFields: never;
        Insert: {
          anulado?: boolean;
          anulado_en?: string | null;
          anulado_por?: string | null;
          articulo_id: string;
          cliente_id: string;
          comprobante_documento_id?: string | null;
          con_traspaso?: boolean;
          costo_traspaso?: number;
          created_at?: string;
          created_by?: string | null;
          estado?: Database["public"]["Enums"]["estado_compra"];
          estado_verificacion?: Database["public"]["Enums"]["estado_verificacion_pago"];
          fecha_efectiva?: string;
          id?: string;
          idempotency_key?: string | null;
          local_id: string;
          metodo_pago: Database["public"]["Enums"]["metodo_pago"];
          motivo_anulacion?: string | null;
          nota_traspaso?: string | null;
          nota_verificacion?: string | null;
          numero: string;
          observaciones?: string | null;
          precio_compra: number;
          referencia?: string | null;
          soporte_documento_id?: string | null;
          verificado_en?: string | null;
          verificado_por?: string | null;
        };
        Update: {
          anulado?: boolean;
          anulado_en?: string | null;
          anulado_por?: string | null;
          articulo_id?: string;
          cliente_id?: string;
          comprobante_documento_id?: string | null;
          con_traspaso?: boolean;
          costo_traspaso?: number;
          created_at?: string;
          created_by?: string | null;
          estado?: Database["public"]["Enums"]["estado_compra"];
          estado_verificacion?: Database["public"]["Enums"]["estado_verificacion_pago"];
          fecha_efectiva?: string;
          id?: string;
          idempotency_key?: string | null;
          local_id?: string;
          metodo_pago?: Database["public"]["Enums"]["metodo_pago"];
          motivo_anulacion?: string | null;
          nota_traspaso?: string | null;
          nota_verificacion?: string | null;
          numero?: string;
          observaciones?: string | null;
          precio_compra?: number;
          referencia?: string | null;
          soporte_documento_id?: string | null;
          verificado_en?: string | null;
          verificado_por?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "compras_anulado_por_fkey";
            columns: ["anulado_por"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "compras_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: false;
            referencedRelation: "articulos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "compras_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: false;
            referencedRelation: "vw_articulos_colaborador";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "compras_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: false;
            referencedRelation: "vw_articulos_comprables";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "compras_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: false;
            referencedRelation: "vw_articulos_vendibles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "compras_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "compras_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "vw_clientes_colaborador";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "compras_comprobante_documento_id_fkey";
            columns: ["comprobante_documento_id"];
            isOneToOne: false;
            referencedRelation: "documentos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "compras_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "compras_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "compras_soporte_documento_id_fkey";
            columns: ["soporte_documento_id"];
            isOneToOne: false;
            referencedRelation: "documentos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "compras_verificado_por_fkey";
            columns: ["verificado_por"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
        ];
      };
      configuracion_documentos: {
        Row: {
          encabezado_texto: string | null;
          local_id: string;
          logo_path: string | null;
          marca_agua_path: string | null;
          pie_texto: string | null;
          sello_path: string | null;
          updated_at: string;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          encabezado_texto?: string | null;
          local_id: string;
          logo_path?: string | null;
          marca_agua_path?: string | null;
          pie_texto?: string | null;
          sello_path?: string | null;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: {
          encabezado_texto?: string | null;
          local_id?: string;
          logo_path?: string | null;
          marca_agua_path?: string | null;
          pie_texto?: string | null;
          sello_path?: string | null;
          updated_at?: string;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "configuracion_documentos_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: true;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "configuracion_documentos_updated_by_fkey";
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
      contrato_impresiones: {
        Row: {
          contrato_id: string;
          copia: boolean;
          created_at: string;
          fecha: string;
          id: string;
          ip: string | null;
          local_id: string;
          user_agent: string | null;
          usuario_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          contrato_id: string;
          copia?: boolean;
          created_at?: string;
          fecha?: string;
          id?: string;
          ip?: string | null;
          local_id: string;
          user_agent?: string | null;
          usuario_id?: string | null;
        };
        Update: {
          contrato_id?: string;
          copia?: boolean;
          created_at?: string;
          fecha?: string;
          id?: string;
          ip?: string | null;
          local_id?: string;
          user_agent?: string | null;
          usuario_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "contrato_impresiones_contrato_id_fkey";
            columns: ["contrato_id"];
            isOneToOne: false;
            referencedRelation: "contratos_generados";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "contrato_impresiones_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "contrato_impresiones_usuario_id_fkey";
            columns: ["usuario_id"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
        ];
      };
      contratos_generados: {
        Row: {
          aceptacion: NonNullable<Json>;
          anulado: boolean;
          anulado_en: string | null;
          anulado_por: string | null;
          cliente_id: string;
          contenido: string;
          created_at: string;
          created_by: string | null;
          documento_id: string | null;
          entidad_id: string;
          entidad_tipo: string;
          estado: string;
          evidencia_documento_id: string | null;
          generado_en: string | null;
          generado_por: string | null;
          hash: string | null;
          id: string;
          idempotency_key: string | null;
          impresiones: number;
          local_id: string;
          motivo_anulacion: string | null;
          numero: string;
          plantilla_id: string;
          plantilla_nombre: string;
          plantilla_version: number;
          snapshot: NonNullable<Json>;
          snapshot_hash: string;
          tipo: string;
          updated_at: string;
          valor: number;
        };
        ComputedFields: never;
        Insert: {
          aceptacion?: NonNullable<Json>;
          anulado?: boolean;
          anulado_en?: string | null;
          anulado_por?: string | null;
          cliente_id: string;
          contenido: string;
          created_at?: string;
          created_by?: string | null;
          documento_id?: string | null;
          entidad_id: string;
          entidad_tipo: string;
          estado?: string;
          evidencia_documento_id?: string | null;
          generado_en?: string | null;
          generado_por?: string | null;
          hash?: string | null;
          id?: string;
          idempotency_key?: string | null;
          impresiones?: number;
          local_id: string;
          motivo_anulacion?: string | null;
          numero: string;
          plantilla_id: string;
          plantilla_nombre: string;
          plantilla_version: number;
          snapshot: NonNullable<Json>;
          snapshot_hash: string;
          tipo: string;
          updated_at?: string;
          valor?: number;
        };
        Update: {
          aceptacion?: NonNullable<Json>;
          anulado?: boolean;
          anulado_en?: string | null;
          anulado_por?: string | null;
          cliente_id?: string;
          contenido?: string;
          created_at?: string;
          created_by?: string | null;
          documento_id?: string | null;
          entidad_id?: string;
          entidad_tipo?: string;
          estado?: string;
          evidencia_documento_id?: string | null;
          generado_en?: string | null;
          generado_por?: string | null;
          hash?: string | null;
          id?: string;
          idempotency_key?: string | null;
          impresiones?: number;
          local_id?: string;
          motivo_anulacion?: string | null;
          numero?: string;
          plantilla_id?: string;
          plantilla_nombre?: string;
          plantilla_version?: number;
          snapshot?: NonNullable<Json>;
          snapshot_hash?: string;
          tipo?: string;
          updated_at?: string;
          valor?: number;
        };
        Relationships: [
          {
            foreignKeyName: "contratos_generados_anulado_por_fkey";
            columns: ["anulado_por"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "contratos_generados_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "contratos_generados_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "vw_clientes_colaborador";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "contratos_generados_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "contratos_generados_documento_id_fkey";
            columns: ["documento_id"];
            isOneToOne: false;
            referencedRelation: "documentos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "contratos_generados_evidencia_documento_id_fkey";
            columns: ["evidencia_documento_id"];
            isOneToOne: false;
            referencedRelation: "documentos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "contratos_generados_generado_por_fkey";
            columns: ["generado_por"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "contratos_generados_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "contratos_generados_plantilla_id_fkey";
            columns: ["plantilla_id"];
            isOneToOne: false;
            referencedRelation: "plantillas_contrato";
            referencedColumns: ["id"];
          },
        ];
      };
      devoluciones_venta: {
        Row: {
          articulo_id: string;
          cliente_id: string;
          created_at: string;
          created_by: string | null;
          estado_articulo: Database["public"]["Enums"]["estado_articulo"];
          factura_id: string | null;
          fecha_efectiva: string;
          id: string;
          idempotency_key: string | null;
          inspeccion: string | null;
          local_id: string;
          monto_reembolso: number;
          motivo: string;
          numero: string;
          observaciones: string | null;
          pagos_snapshot: NonNullable<Json>;
          receptor_documento: string | null;
          receptor_nombre: string;
          receptor_telefono: string | null;
          venta_id: string;
        };
        ComputedFields: never;
        Insert: {
          articulo_id: string;
          cliente_id: string;
          created_at?: string;
          created_by?: string | null;
          estado_articulo?: Database["public"]["Enums"]["estado_articulo"];
          factura_id?: string | null;
          fecha_efectiva?: string;
          id?: string;
          idempotency_key?: string | null;
          inspeccion?: string | null;
          local_id: string;
          monto_reembolso?: number;
          motivo: string;
          numero: string;
          observaciones?: string | null;
          pagos_snapshot?: NonNullable<Json>;
          receptor_documento?: string | null;
          receptor_nombre: string;
          receptor_telefono?: string | null;
          venta_id: string;
        };
        Update: {
          articulo_id?: string;
          cliente_id?: string;
          created_at?: string;
          created_by?: string | null;
          estado_articulo?: Database["public"]["Enums"]["estado_articulo"];
          factura_id?: string | null;
          fecha_efectiva?: string;
          id?: string;
          idempotency_key?: string | null;
          inspeccion?: string | null;
          local_id?: string;
          monto_reembolso?: number;
          motivo?: string;
          numero?: string;
          observaciones?: string | null;
          pagos_snapshot?: NonNullable<Json>;
          receptor_documento?: string | null;
          receptor_nombre?: string;
          receptor_telefono?: string | null;
          venta_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "devoluciones_venta_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: false;
            referencedRelation: "articulos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "devoluciones_venta_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: false;
            referencedRelation: "vw_articulos_colaborador";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "devoluciones_venta_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: false;
            referencedRelation: "vw_articulos_comprables";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "devoluciones_venta_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: false;
            referencedRelation: "vw_articulos_vendibles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "devoluciones_venta_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "devoluciones_venta_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "vw_clientes_colaborador";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "devoluciones_venta_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "devoluciones_venta_factura_id_fkey";
            columns: ["factura_id"];
            isOneToOne: false;
            referencedRelation: "facturas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "devoluciones_venta_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "devoluciones_venta_venta_id_fkey";
            columns: ["venta_id"];
            isOneToOne: false;
            referencedRelation: "ventas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "devoluciones_venta_venta_id_fkey";
            columns: ["venta_id"];
            isOneToOne: false;
            referencedRelation: "vw_ventas_colaborador";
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
      empeno_adjudicaciones: {
        Row: {
          acta_documento_id: string | null;
          autorizado_por: string | null;
          created_at: string;
          empeno_id: string;
          fecha: string;
          id: string;
          local_id: string;
          observaciones: string | null;
          precio_venta: number;
          saldo_condonado: number;
          valor_avaluo: number;
        };
        ComputedFields: never;
        Insert: {
          acta_documento_id?: string | null;
          autorizado_por?: string | null;
          created_at?: string;
          empeno_id: string;
          fecha?: string;
          id?: string;
          local_id: string;
          observaciones?: string | null;
          precio_venta?: number;
          saldo_condonado: number;
          valor_avaluo: number;
        };
        Update: {
          acta_documento_id?: string | null;
          autorizado_por?: string | null;
          created_at?: string;
          empeno_id?: string;
          fecha?: string;
          id?: string;
          local_id?: string;
          observaciones?: string | null;
          precio_venta?: number;
          saldo_condonado?: number;
          valor_avaluo?: number;
        };
        Relationships: [
          {
            foreignKeyName: "empeno_adjudicaciones_acta_documento_id_fkey";
            columns: ["acta_documento_id"];
            isOneToOne: false;
            referencedRelation: "documentos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "empeno_adjudicaciones_autorizado_por_fkey";
            columns: ["autorizado_por"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "empeno_adjudicaciones_empeno_id_fkey";
            columns: ["empeno_id"];
            isOneToOne: true;
            referencedRelation: "empenos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "empeno_adjudicaciones_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
        ];
      };
      empeno_eventos: {
        Row: {
          actor_id: string | null;
          created_at: string;
          datos: NonNullable<Json>;
          empeno_id: string;
          fecha: string;
          id: string;
          local_id: string;
          tipo: string;
        };
        ComputedFields: never;
        Insert: {
          actor_id?: string | null;
          created_at?: string;
          datos?: NonNullable<Json>;
          empeno_id: string;
          fecha?: string;
          id?: string;
          local_id: string;
          tipo: string;
        };
        Update: {
          actor_id?: string | null;
          created_at?: string;
          datos?: NonNullable<Json>;
          empeno_id?: string;
          fecha?: string;
          id?: string;
          local_id?: string;
          tipo?: string;
        };
        Relationships: [
          {
            foreignKeyName: "empeno_eventos_actor_id_fkey";
            columns: ["actor_id"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "empeno_eventos_empeno_id_fkey";
            columns: ["empeno_id"];
            isOneToOne: false;
            referencedRelation: "empenos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "empeno_eventos_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
        ];
      };
      empeno_pagos: {
        Row: {
          anulado: boolean;
          anulado_en: string | null;
          anulado_por: string | null;
          aplicado_capital: number;
          aplicado_cargo: number;
          aplicado_interes: number;
          aplicado_mora: number;
          caja_movimiento_id: string | null;
          created_at: string;
          created_by: string | null;
          empeno_id: string;
          fecha_efectiva: string;
          id: string;
          idempotency_key: string | null;
          local_id: string;
          metodo_pago: Database["public"]["Enums"]["metodo_pago"];
          monto: number;
          motivo_anulacion: string | null;
          notas: string | null;
          numero_recibo: string;
          referencia: string | null;
          saldo_capital_despues: number;
          saldo_total_despues: number;
        };
        ComputedFields: never;
        Insert: {
          anulado?: boolean;
          anulado_en?: string | null;
          anulado_por?: string | null;
          aplicado_capital?: number;
          aplicado_cargo?: number;
          aplicado_interes?: number;
          aplicado_mora?: number;
          caja_movimiento_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          empeno_id: string;
          fecha_efectiva?: string;
          id?: string;
          idempotency_key?: string | null;
          local_id: string;
          metodo_pago: Database["public"]["Enums"]["metodo_pago"];
          monto: number;
          motivo_anulacion?: string | null;
          notas?: string | null;
          numero_recibo: string;
          referencia?: string | null;
          saldo_capital_despues: number;
          saldo_total_despues: number;
        };
        Update: {
          anulado?: boolean;
          anulado_en?: string | null;
          anulado_por?: string | null;
          aplicado_capital?: number;
          aplicado_cargo?: number;
          aplicado_interes?: number;
          aplicado_mora?: number;
          caja_movimiento_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          empeno_id?: string;
          fecha_efectiva?: string;
          id?: string;
          idempotency_key?: string | null;
          local_id?: string;
          metodo_pago?: Database["public"]["Enums"]["metodo_pago"];
          monto?: number;
          motivo_anulacion?: string | null;
          notas?: string | null;
          numero_recibo?: string;
          referencia?: string | null;
          saldo_capital_despues?: number;
          saldo_total_despues?: number;
        };
        Relationships: [
          {
            foreignKeyName: "empeno_pagos_anulado_por_fkey";
            columns: ["anulado_por"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "empeno_pagos_caja_movimiento_id_fkey";
            columns: ["caja_movimiento_id"];
            isOneToOne: false;
            referencedRelation: "caja_movimientos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "empeno_pagos_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "empeno_pagos_empeno_id_fkey";
            columns: ["empeno_id"];
            isOneToOne: false;
            referencedRelation: "empenos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "empeno_pagos_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
        ];
      };
      empeno_prorrogas: {
        Row: {
          condiciones_snapshot: NonNullable<Json>;
          created_at: string;
          created_by: string | null;
          empeno_id: string;
          fecha_anterior: string;
          fecha_nueva: string;
          id: string;
          idempotency_key: string | null;
          interes_pagado: number;
          local_id: string;
          monto_pagado: number;
        };
        ComputedFields: never;
        Insert: {
          condiciones_snapshot?: NonNullable<Json>;
          created_at?: string;
          created_by?: string | null;
          empeno_id: string;
          fecha_anterior: string;
          fecha_nueva: string;
          id?: string;
          idempotency_key?: string | null;
          interes_pagado?: number;
          local_id: string;
          monto_pagado?: number;
        };
        Update: {
          condiciones_snapshot?: NonNullable<Json>;
          created_at?: string;
          created_by?: string | null;
          empeno_id?: string;
          fecha_anterior?: string;
          fecha_nueva?: string;
          id?: string;
          idempotency_key?: string | null;
          interes_pagado?: number;
          local_id?: string;
          monto_pagado?: number;
        };
        Relationships: [
          {
            foreignKeyName: "empeno_prorrogas_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "empeno_prorrogas_empeno_id_fkey";
            columns: ["empeno_id"];
            isOneToOne: false;
            referencedRelation: "empenos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "empeno_prorrogas_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
        ];
      };
      empeno_recuperaciones: {
        Row: {
          caja_movimiento_id: string | null;
          created_at: string;
          created_by: string | null;
          documento_id: string | null;
          empeno_id: string;
          fecha: string;
          id: string;
          idempotency_key: string | null;
          local_id: string;
          metodo_pago: Database["public"]["Enums"]["metodo_pago"];
          monto_extra: number;
          monto_pagado: number;
          recibo: string;
          referencia: string | null;
          total: number;
        };
        ComputedFields: never;
        Insert: {
          caja_movimiento_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          documento_id?: string | null;
          empeno_id: string;
          fecha?: string;
          id?: string;
          idempotency_key?: string | null;
          local_id: string;
          metodo_pago: Database["public"]["Enums"]["metodo_pago"];
          monto_extra?: number;
          monto_pagado: number;
          recibo: string;
          referencia?: string | null;
          total: number;
        };
        Update: {
          caja_movimiento_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          documento_id?: string | null;
          empeno_id?: string;
          fecha?: string;
          id?: string;
          idempotency_key?: string | null;
          local_id?: string;
          metodo_pago?: Database["public"]["Enums"]["metodo_pago"];
          monto_extra?: number;
          monto_pagado?: number;
          recibo?: string;
          referencia?: string | null;
          total?: number;
        };
        Relationships: [
          {
            foreignKeyName: "empeno_recuperaciones_caja_movimiento_id_fkey";
            columns: ["caja_movimiento_id"];
            isOneToOne: false;
            referencedRelation: "caja_movimientos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "empeno_recuperaciones_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "empeno_recuperaciones_documento_id_fkey";
            columns: ["documento_id"];
            isOneToOne: false;
            referencedRelation: "documentos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "empeno_recuperaciones_empeno_id_fkey";
            columns: ["empeno_id"];
            isOneToOne: false;
            referencedRelation: "empenos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "empeno_recuperaciones_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
        ];
      };
      empenos: {
        Row: {
          aceptacion_documento_id: string | null;
          aceptado_en: string | null;
          anulado: boolean;
          anulado_en: string | null;
          anulado_por: string | null;
          articulo_id: string;
          base_calculo: string;
          cargo_admin: number;
          cargo_pendiente_cache: number;
          cliente_id: string;
          condiciones_snapshot: NonNullable<Json>;
          contrato_id: string | null;
          created_at: string;
          created_by: string | null;
          dias_gracia: number;
          estado: Database["public"]["Enums"]["estado_empeno"];
          fecha_inicio: string;
          fecha_limite_recuperacion: string | null;
          fecha_ultimo_corte: string;
          fecha_vencimiento: string;
          id: string;
          idempotency_key: string | null;
          interes_pendiente_cache: number;
          local_id: string;
          monto_prestado: number;
          monto_recuperacion_extra: number;
          mora_pendiente_cache: number;
          motivo_anulacion: string | null;
          motivo_recuperacion: string | null;
          numero: string;
          observaciones: string | null;
          plan_id: string;
          plazo_dias: number;
          porcentaje_avaluo: number;
          redondeo: number;
          saldo_capital_cache: number;
          tasa_interes_mensual: number;
          tasa_mora_mensual: number;
          updated_at: string;
          updated_by: string | null;
          valor_avaluo: number;
          version: number;
        };
        ComputedFields: never;
        Insert: {
          aceptacion_documento_id?: string | null;
          aceptado_en?: string | null;
          anulado?: boolean;
          anulado_en?: string | null;
          anulado_por?: string | null;
          articulo_id: string;
          base_calculo?: string;
          cargo_admin?: number;
          cargo_pendiente_cache?: number;
          cliente_id: string;
          condiciones_snapshot: NonNullable<Json>;
          contrato_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          dias_gracia?: number;
          estado?: Database["public"]["Enums"]["estado_empeno"];
          fecha_inicio: string;
          fecha_limite_recuperacion?: string | null;
          fecha_ultimo_corte: string;
          fecha_vencimiento: string;
          id?: string;
          idempotency_key?: string | null;
          interes_pendiente_cache?: number;
          local_id: string;
          monto_prestado: number;
          monto_recuperacion_extra?: number;
          mora_pendiente_cache?: number;
          motivo_anulacion?: string | null;
          motivo_recuperacion?: string | null;
          numero: string;
          observaciones?: string | null;
          plan_id: string;
          plazo_dias: number;
          porcentaje_avaluo: number;
          redondeo?: number;
          saldo_capital_cache: number;
          tasa_interes_mensual: number;
          tasa_mora_mensual?: number;
          updated_at?: string;
          updated_by?: string | null;
          valor_avaluo: number;
          version?: number;
        };
        Update: {
          aceptacion_documento_id?: string | null;
          aceptado_en?: string | null;
          anulado?: boolean;
          anulado_en?: string | null;
          anulado_por?: string | null;
          articulo_id?: string;
          base_calculo?: string;
          cargo_admin?: number;
          cargo_pendiente_cache?: number;
          cliente_id?: string;
          condiciones_snapshot?: NonNullable<Json>;
          contrato_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          dias_gracia?: number;
          estado?: Database["public"]["Enums"]["estado_empeno"];
          fecha_inicio?: string;
          fecha_limite_recuperacion?: string | null;
          fecha_ultimo_corte?: string;
          fecha_vencimiento?: string;
          id?: string;
          idempotency_key?: string | null;
          interes_pendiente_cache?: number;
          local_id?: string;
          monto_prestado?: number;
          monto_recuperacion_extra?: number;
          mora_pendiente_cache?: number;
          motivo_anulacion?: string | null;
          motivo_recuperacion?: string | null;
          numero?: string;
          observaciones?: string | null;
          plan_id?: string;
          plazo_dias?: number;
          porcentaje_avaluo?: number;
          redondeo?: number;
          saldo_capital_cache?: number;
          tasa_interes_mensual?: number;
          tasa_mora_mensual?: number;
          updated_at?: string;
          updated_by?: string | null;
          valor_avaluo?: number;
          version?: number;
        };
        Relationships: [
          {
            foreignKeyName: "empenos_aceptacion_documento_id_fkey";
            columns: ["aceptacion_documento_id"];
            isOneToOne: false;
            referencedRelation: "documentos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "empenos_anulado_por_fkey";
            columns: ["anulado_por"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "empenos_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: false;
            referencedRelation: "articulos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "empenos_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: false;
            referencedRelation: "vw_articulos_colaborador";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "empenos_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: false;
            referencedRelation: "vw_articulos_comprables";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "empenos_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: false;
            referencedRelation: "vw_articulos_vendibles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "empenos_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "empenos_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "vw_clientes_colaborador";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "empenos_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "empenos_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "empenos_plan_id_fkey";
            columns: ["plan_id"];
            isOneToOne: false;
            referencedRelation: "planes_empeno";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "empenos_updated_by_fkey";
            columns: ["updated_by"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
        ];
      };
      entregas: {
        Row: {
          acta_documento_id: string | null;
          created_at: string;
          created_by: string | null;
          empeno_id: string | null;
          evidencia_documento_id: string | null;
          fecha: string;
          id: string;
          local_id: string;
          observaciones: string | null;
          receptor_documento: string | null;
          receptor_nombre: string;
          receptor_telefono: string | null;
          tipo: string;
          venta_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          acta_documento_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          empeno_id?: string | null;
          evidencia_documento_id?: string | null;
          fecha?: string;
          id?: string;
          local_id: string;
          observaciones?: string | null;
          receptor_documento?: string | null;
          receptor_nombre: string;
          receptor_telefono?: string | null;
          tipo?: string;
          venta_id?: string | null;
        };
        Update: {
          acta_documento_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          empeno_id?: string | null;
          evidencia_documento_id?: string | null;
          fecha?: string;
          id?: string;
          local_id?: string;
          observaciones?: string | null;
          receptor_documento?: string | null;
          receptor_nombre?: string;
          receptor_telefono?: string | null;
          tipo?: string;
          venta_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "entregas_acta_documento_id_fkey";
            columns: ["acta_documento_id"];
            isOneToOne: false;
            referencedRelation: "documentos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "entregas_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "entregas_evidencia_documento_id_fkey";
            columns: ["evidencia_documento_id"];
            isOneToOne: false;
            referencedRelation: "documentos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "entregas_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "entregas_venta_id_fkey";
            columns: ["venta_id"];
            isOneToOne: false;
            referencedRelation: "ventas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "entregas_venta_id_fkey";
            columns: ["venta_id"];
            isOneToOne: false;
            referencedRelation: "vw_ventas_colaborador";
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
      exportaciones: {
        Row: {
          created_at: string;
          error: string | null;
          estado: string;
          filtros: NonNullable<Json>;
          formato: string;
          hash_sha256: string | null;
          id: string;
          idempotency_key: string | null;
          local_id: string | null;
          modulo: string;
          nombre: string;
          storage_path: string | null;
          tamano: number;
          usuario_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          error?: string | null;
          estado?: string;
          filtros?: NonNullable<Json>;
          formato: string;
          hash_sha256?: string | null;
          id?: string;
          idempotency_key?: string | null;
          local_id?: string | null;
          modulo: string;
          nombre: string;
          storage_path?: string | null;
          tamano?: number;
          usuario_id?: string | null;
        };
        Update: {
          created_at?: string;
          error?: string | null;
          estado?: string;
          filtros?: NonNullable<Json>;
          formato?: string;
          hash_sha256?: string | null;
          id?: string;
          idempotency_key?: string | null;
          local_id?: string | null;
          modulo?: string;
          nombre?: string;
          storage_path?: string | null;
          tamano?: number;
          usuario_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "exportaciones_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "exportaciones_usuario_id_fkey";
            columns: ["usuario_id"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
        ];
      };
      factura_impresiones: {
        Row: {
          copia: boolean;
          created_at: string;
          factura_id: string;
          fecha: string;
          id: string;
          ip: string | null;
          local_id: string;
          user_agent: string | null;
          usuario_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          copia?: boolean;
          created_at?: string;
          factura_id: string;
          fecha?: string;
          id?: string;
          ip?: string | null;
          local_id: string;
          user_agent?: string | null;
          usuario_id?: string | null;
        };
        Update: {
          copia?: boolean;
          created_at?: string;
          factura_id?: string;
          fecha?: string;
          id?: string;
          ip?: string | null;
          local_id?: string;
          user_agent?: string | null;
          usuario_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "factura_impresiones_factura_id_fkey";
            columns: ["factura_id"];
            isOneToOne: false;
            referencedRelation: "facturas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "factura_impresiones_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "factura_impresiones_usuario_id_fkey";
            columns: ["usuario_id"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
        ];
      };
      factura_items: {
        Row: {
          cantidad: number;
          descripcion: string;
          descuento: number;
          factura_id: string;
          id: string;
          impuesto_pct: number;
          impuesto_valor: number;
          local_id: string;
          total: number;
          valor_unitario: number;
        };
        ComputedFields: never;
        Insert: {
          cantidad?: number;
          descripcion: string;
          descuento?: number;
          factura_id: string;
          id?: string;
          impuesto_pct?: number;
          impuesto_valor?: number;
          local_id: string;
          total?: number;
          valor_unitario?: number;
        };
        Update: {
          cantidad?: number;
          descripcion?: string;
          descuento?: number;
          factura_id?: string;
          id?: string;
          impuesto_pct?: number;
          impuesto_valor?: number;
          local_id?: string;
          total?: number;
          valor_unitario?: number;
        };
        Relationships: [
          {
            foreignKeyName: "factura_items_factura_id_fkey";
            columns: ["factura_id"];
            isOneToOne: false;
            referencedRelation: "facturas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "factura_items_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
        ];
      };
      facturas: {
        Row: {
          anulado: boolean;
          anulado_en: string | null;
          anulado_por: string | null;
          cliente_id: string | null;
          created_at: string;
          created_by: string | null;
          cufe: string | null;
          descuento: number;
          documento_id: string | null;
          estado: Database["public"]["Enums"]["estado_factura"];
          estado_dian: string | null;
          fecha_efectiva: string;
          formato_version: number;
          generado_en: string | null;
          generado_por: string | null;
          id: string;
          impresiones: number;
          impuestos: number;
          local_id: string;
          motivo_anulacion: string | null;
          numero: string;
          operacion_numero: string | null;
          origen_id: string | null;
          origen_tipo: string | null;
          pdf_hash: string | null;
          regularizada: boolean;
          snapshot: Json | null;
          snapshot_hash: string | null;
          subtotal: number;
          tipo: Database["public"]["Enums"]["tipo_factura"];
          total: number;
          venta_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          anulado?: boolean;
          anulado_en?: string | null;
          anulado_por?: string | null;
          cliente_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          cufe?: string | null;
          descuento?: number;
          documento_id?: string | null;
          estado?: Database["public"]["Enums"]["estado_factura"];
          estado_dian?: string | null;
          fecha_efectiva?: string;
          formato_version?: number;
          generado_en?: string | null;
          generado_por?: string | null;
          id?: string;
          impresiones?: number;
          impuestos?: number;
          local_id: string;
          motivo_anulacion?: string | null;
          numero: string;
          operacion_numero?: string | null;
          origen_id?: string | null;
          origen_tipo?: string | null;
          pdf_hash?: string | null;
          regularizada?: boolean;
          snapshot?: Json | null;
          snapshot_hash?: string | null;
          subtotal?: number;
          tipo?: Database["public"]["Enums"]["tipo_factura"];
          total?: number;
          venta_id?: string | null;
        };
        Update: {
          anulado?: boolean;
          anulado_en?: string | null;
          anulado_por?: string | null;
          cliente_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          cufe?: string | null;
          descuento?: number;
          documento_id?: string | null;
          estado?: Database["public"]["Enums"]["estado_factura"];
          estado_dian?: string | null;
          fecha_efectiva?: string;
          formato_version?: number;
          generado_en?: string | null;
          generado_por?: string | null;
          id?: string;
          impresiones?: number;
          impuestos?: number;
          local_id?: string;
          motivo_anulacion?: string | null;
          numero?: string;
          operacion_numero?: string | null;
          origen_id?: string | null;
          origen_tipo?: string | null;
          pdf_hash?: string | null;
          regularizada?: boolean;
          snapshot?: Json | null;
          snapshot_hash?: string | null;
          subtotal?: number;
          tipo?: Database["public"]["Enums"]["tipo_factura"];
          total?: number;
          venta_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "facturas_anulado_por_fkey";
            columns: ["anulado_por"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "facturas_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "facturas_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "vw_clientes_colaborador";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "facturas_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "facturas_documento_id_fkey";
            columns: ["documento_id"];
            isOneToOne: false;
            referencedRelation: "documentos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "facturas_generado_por_fkey";
            columns: ["generado_por"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "facturas_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "facturas_venta_id_fkey";
            columns: ["venta_id"];
            isOneToOne: false;
            referencedRelation: "ventas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "facturas_venta_id_fkey";
            columns: ["venta_id"];
            isOneToOne: false;
            referencedRelation: "vw_ventas_colaborador";
            referencedColumns: ["id"];
          },
        ];
      };
      financiamiento_cuotas: {
        Row: {
          capital: number;
          created_at: string;
          cuota: number;
          estado: Database["public"]["Enums"]["estado_cuota"];
          fecha_pago: string | null;
          fecha_vencimiento: string;
          financiamiento_id: string;
          id: string;
          interes: number;
          interes_condonado: number;
          local_id: string;
          monto_pagado: number;
          mora_calculada: number;
          numero: number;
          saldo_capital: number;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          capital: number;
          created_at?: string;
          cuota: number;
          estado?: Database["public"]["Enums"]["estado_cuota"];
          fecha_pago?: string | null;
          fecha_vencimiento: string;
          financiamiento_id: string;
          id?: string;
          interes: number;
          interes_condonado?: number;
          local_id: string;
          monto_pagado?: number;
          mora_calculada?: number;
          numero: number;
          saldo_capital: number;
          updated_at?: string;
        };
        Update: {
          capital?: number;
          created_at?: string;
          cuota?: number;
          estado?: Database["public"]["Enums"]["estado_cuota"];
          fecha_pago?: string | null;
          fecha_vencimiento?: string;
          financiamiento_id?: string;
          id?: string;
          interes?: number;
          interes_condonado?: number;
          local_id?: string;
          monto_pagado?: number;
          mora_calculada?: number;
          numero?: number;
          saldo_capital?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "financiamiento_cuotas_financiamiento_id_fkey";
            columns: ["financiamiento_id"];
            isOneToOne: false;
            referencedRelation: "financiamientos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "financiamiento_cuotas_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
        ];
      };
      financiamiento_eventos: {
        Row: {
          actor_id: string | null;
          created_at: string;
          datos: NonNullable<Json>;
          fecha: string;
          financiamiento_id: string;
          id: string;
          local_id: string;
          tipo: string;
        };
        ComputedFields: never;
        Insert: {
          actor_id?: string | null;
          created_at?: string;
          datos?: NonNullable<Json>;
          fecha?: string;
          financiamiento_id: string;
          id?: string;
          local_id: string;
          tipo: string;
        };
        Update: {
          actor_id?: string | null;
          created_at?: string;
          datos?: NonNullable<Json>;
          fecha?: string;
          financiamiento_id?: string;
          id?: string;
          local_id?: string;
          tipo?: string;
        };
        Relationships: [
          {
            foreignKeyName: "financiamiento_eventos_actor_id_fkey";
            columns: ["actor_id"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "financiamiento_eventos_financiamiento_id_fkey";
            columns: ["financiamiento_id"];
            isOneToOne: false;
            referencedRelation: "financiamientos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "financiamiento_eventos_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
        ];
      };
      financiamiento_pago_aplicaciones: {
        Row: {
          capital: number;
          created_at: string;
          cuota_id: string;
          financiamiento_id: string;
          id: string;
          interes: number;
          local_id: string;
          mora: number;
          pago_id: string;
        };
        ComputedFields: never;
        Insert: {
          capital?: number;
          created_at?: string;
          cuota_id: string;
          financiamiento_id: string;
          id?: string;
          interes?: number;
          local_id: string;
          mora?: number;
          pago_id: string;
        };
        Update: {
          capital?: number;
          created_at?: string;
          cuota_id?: string;
          financiamiento_id?: string;
          id?: string;
          interes?: number;
          local_id?: string;
          mora?: number;
          pago_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "financiamiento_pago_aplicaciones_cuota_id_fkey";
            columns: ["cuota_id"];
            isOneToOne: false;
            referencedRelation: "financiamiento_cuotas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "financiamiento_pago_aplicaciones_financiamiento_id_fkey";
            columns: ["financiamiento_id"];
            isOneToOne: false;
            referencedRelation: "financiamientos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "financiamiento_pago_aplicaciones_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "financiamiento_pago_aplicaciones_pago_id_fkey";
            columns: ["pago_id"];
            isOneToOne: false;
            referencedRelation: "financiamiento_pagos";
            referencedColumns: ["id"];
          },
        ];
      };
      financiamiento_pagos: {
        Row: {
          anulado: boolean;
          anulado_en: string | null;
          anulado_por: string | null;
          caja_movimiento_id: string | null;
          capital_aplicado: number;
          concepto: string;
          created_at: string;
          created_by: string | null;
          fecha_efectiva: string;
          financiamiento_id: string;
          id: string;
          idempotency_key: string | null;
          interes_aplicado: number;
          local_id: string;
          metodo_pago: Database["public"]["Enums"]["metodo_pago"];
          monto: number;
          mora_aplicada: number;
          motivo_anulacion: string | null;
          numero_recibo: string;
          penalidad_aplicada: number;
          referencia: string | null;
        };
        ComputedFields: never;
        Insert: {
          anulado?: boolean;
          anulado_en?: string | null;
          anulado_por?: string | null;
          caja_movimiento_id?: string | null;
          capital_aplicado?: number;
          concepto?: string;
          created_at?: string;
          created_by?: string | null;
          fecha_efectiva?: string;
          financiamiento_id: string;
          id?: string;
          idempotency_key?: string | null;
          interes_aplicado?: number;
          local_id: string;
          metodo_pago: Database["public"]["Enums"]["metodo_pago"];
          monto: number;
          mora_aplicada?: number;
          motivo_anulacion?: string | null;
          numero_recibo: string;
          penalidad_aplicada?: number;
          referencia?: string | null;
        };
        Update: {
          anulado?: boolean;
          anulado_en?: string | null;
          anulado_por?: string | null;
          caja_movimiento_id?: string | null;
          capital_aplicado?: number;
          concepto?: string;
          created_at?: string;
          created_by?: string | null;
          fecha_efectiva?: string;
          financiamiento_id?: string;
          id?: string;
          idempotency_key?: string | null;
          interes_aplicado?: number;
          local_id?: string;
          metodo_pago?: Database["public"]["Enums"]["metodo_pago"];
          monto?: number;
          mora_aplicada?: number;
          motivo_anulacion?: string | null;
          numero_recibo?: string;
          penalidad_aplicada?: number;
          referencia?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "financiamiento_pagos_anulado_por_fkey";
            columns: ["anulado_por"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "financiamiento_pagos_caja_movimiento_id_fkey";
            columns: ["caja_movimiento_id"];
            isOneToOne: false;
            referencedRelation: "caja_movimientos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "financiamiento_pagos_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "financiamiento_pagos_financiamiento_id_fkey";
            columns: ["financiamiento_id"];
            isOneToOne: false;
            referencedRelation: "financiamientos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "financiamiento_pagos_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
        ];
      };
      financiamientos: {
        Row: {
          anulado: boolean;
          anulado_en: string | null;
          anulado_por: string | null;
          articulo_id: string;
          cliente_id: string;
          condiciones_snapshot: NonNullable<Json>;
          contrato_id: string | null;
          created_at: string;
          created_by: string | null;
          cuota_inicial: number;
          cuotas_pagadas: number;
          cuotas_vencidas: number;
          descuento: number;
          dias_periodo: number;
          estado: Database["public"]["Enums"]["estado_financiamiento"];
          fecha_inicio: string;
          frecuencia: Database["public"]["Enums"]["frecuencia_pago"];
          id: string;
          idempotency_key: string | null;
          impuestos: number;
          local_id: string;
          metodo_amortizacion: Database["public"]["Enums"]["metodo_amortizacion"];
          monto_financiado: number;
          motivo_anulacion: string | null;
          numero: string;
          numero_cuotas: number;
          plan_id: string;
          precio_venta: number;
          saldo_capital: number;
          saldo_interes: number;
          saldo_mora: number;
          tasa_ea: number;
          tasa_periodo: number;
          total_a_pagar: number;
          total_intereses: number;
          total_venta: number;
          updated_at: string;
          updated_by: string | null;
          valor_cuota: number;
          venta_id: string;
        };
        ComputedFields: never;
        Insert: {
          anulado?: boolean;
          anulado_en?: string | null;
          anulado_por?: string | null;
          articulo_id: string;
          cliente_id: string;
          condiciones_snapshot: NonNullable<Json>;
          contrato_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          cuota_inicial?: number;
          cuotas_pagadas?: number;
          cuotas_vencidas?: number;
          descuento?: number;
          dias_periodo: number;
          estado?: Database["public"]["Enums"]["estado_financiamiento"];
          fecha_inicio: string;
          frecuencia: Database["public"]["Enums"]["frecuencia_pago"];
          id?: string;
          idempotency_key?: string | null;
          impuestos?: number;
          local_id: string;
          metodo_amortizacion: Database["public"]["Enums"]["metodo_amortizacion"];
          monto_financiado: number;
          motivo_anulacion?: string | null;
          numero: string;
          numero_cuotas: number;
          plan_id: string;
          precio_venta: number;
          saldo_capital: number;
          saldo_interes?: number;
          saldo_mora?: number;
          tasa_ea: number;
          tasa_periodo: number;
          total_a_pagar: number;
          total_intereses?: number;
          total_venta: number;
          updated_at?: string;
          updated_by?: string | null;
          valor_cuota: number;
          venta_id: string;
        };
        Update: {
          anulado?: boolean;
          anulado_en?: string | null;
          anulado_por?: string | null;
          articulo_id?: string;
          cliente_id?: string;
          condiciones_snapshot?: NonNullable<Json>;
          contrato_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          cuota_inicial?: number;
          cuotas_pagadas?: number;
          cuotas_vencidas?: number;
          descuento?: number;
          dias_periodo?: number;
          estado?: Database["public"]["Enums"]["estado_financiamiento"];
          fecha_inicio?: string;
          frecuencia?: Database["public"]["Enums"]["frecuencia_pago"];
          id?: string;
          idempotency_key?: string | null;
          impuestos?: number;
          local_id?: string;
          metodo_amortizacion?: Database["public"]["Enums"]["metodo_amortizacion"];
          monto_financiado?: number;
          motivo_anulacion?: string | null;
          numero?: string;
          numero_cuotas?: number;
          plan_id?: string;
          precio_venta?: number;
          saldo_capital?: number;
          saldo_interes?: number;
          saldo_mora?: number;
          tasa_ea?: number;
          tasa_periodo?: number;
          total_a_pagar?: number;
          total_intereses?: number;
          total_venta?: number;
          updated_at?: string;
          updated_by?: string | null;
          valor_cuota?: number;
          venta_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "financiamientos_anulado_por_fkey";
            columns: ["anulado_por"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "financiamientos_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: false;
            referencedRelation: "articulos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "financiamientos_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: false;
            referencedRelation: "vw_articulos_colaborador";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "financiamientos_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: false;
            referencedRelation: "vw_articulos_comprables";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "financiamientos_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: false;
            referencedRelation: "vw_articulos_vendibles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "financiamientos_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "financiamientos_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "vw_clientes_colaborador";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "financiamientos_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "financiamientos_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "financiamientos_plan_id_fkey";
            columns: ["plan_id"];
            isOneToOne: false;
            referencedRelation: "planes_financiamiento";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "financiamientos_updated_by_fkey";
            columns: ["updated_by"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "financiamientos_venta_id_fkey";
            columns: ["venta_id"];
            isOneToOne: false;
            referencedRelation: "ventas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "financiamientos_venta_id_fkey";
            columns: ["venta_id"];
            isOneToOne: false;
            referencedRelation: "vw_ventas_colaborador";
            referencedColumns: ["id"];
          },
        ];
      };
      gastos: {
        Row: {
          anulado: boolean;
          anulado_en: string | null;
          anulado_por: string | null;
          caja_movimiento_id: string | null;
          created_at: string;
          created_by: string | null;
          descripcion: string;
          estado: Database["public"]["Enums"]["estado_gasto"];
          fecha_efectiva: string;
          id: string;
          idempotency_key: string | null;
          local_id: string;
          metodo_pago: Database["public"]["Enums"]["metodo_pago"];
          monto: number;
          motivo_anulacion: string | null;
          soporte_documento_id: string | null;
          tipo_gasto_id: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          anulado?: boolean;
          anulado_en?: string | null;
          anulado_por?: string | null;
          caja_movimiento_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          descripcion: string;
          estado?: Database["public"]["Enums"]["estado_gasto"];
          fecha_efectiva?: string;
          id?: string;
          idempotency_key?: string | null;
          local_id: string;
          metodo_pago: Database["public"]["Enums"]["metodo_pago"];
          monto: number;
          motivo_anulacion?: string | null;
          soporte_documento_id?: string | null;
          tipo_gasto_id?: string | null;
          updated_at?: string;
        };
        Update: {
          anulado?: boolean;
          anulado_en?: string | null;
          anulado_por?: string | null;
          caja_movimiento_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          descripcion?: string;
          estado?: Database["public"]["Enums"]["estado_gasto"];
          fecha_efectiva?: string;
          id?: string;
          idempotency_key?: string | null;
          local_id?: string;
          metodo_pago?: Database["public"]["Enums"]["metodo_pago"];
          monto?: number;
          motivo_anulacion?: string | null;
          soporte_documento_id?: string | null;
          tipo_gasto_id?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "gastos_anulado_por_fkey";
            columns: ["anulado_por"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "gastos_caja_movimiento_id_fkey";
            columns: ["caja_movimiento_id"];
            isOneToOne: false;
            referencedRelation: "caja_movimientos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "gastos_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "gastos_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "gastos_soporte_documento_id_fkey";
            columns: ["soporte_documento_id"];
            isOneToOne: false;
            referencedRelation: "documentos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "gastos_tipo_gasto_id_fkey";
            columns: ["tipo_gasto_id"];
            isOneToOne: false;
            referencedRelation: "tipos_gasto";
            referencedColumns: ["id"];
          },
        ];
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
      importacion_filas: {
        Row: {
          created_at: string;
          datos: NonNullable<Json>;
          entidad_id: string | null;
          errores: NonNullable<Json>;
          estado: string;
          id: string;
          importacion_id: string;
          local_id: string;
          numero_fila: number;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          datos?: NonNullable<Json>;
          entidad_id?: string | null;
          errores?: NonNullable<Json>;
          estado?: string;
          id?: string;
          importacion_id: string;
          local_id: string;
          numero_fila: number;
        };
        Update: {
          created_at?: string;
          datos?: NonNullable<Json>;
          entidad_id?: string | null;
          errores?: NonNullable<Json>;
          estado?: string;
          id?: string;
          importacion_id?: string;
          local_id?: string;
          numero_fila?: number;
        };
        Relationships: [
          {
            foreignKeyName: "importacion_filas_importacion_id_fkey";
            columns: ["importacion_id"];
            isOneToOne: false;
            referencedRelation: "importaciones";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "importacion_filas_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
        ];
      };
      importaciones: {
        Row: {
          aplicado_en: string | null;
          archivo_hash: string;
          archivo_nombre: string;
          archivo_path: string | null;
          creado_por: string | null;
          created_at: string;
          estado: string;
          filas_error: number;
          filas_validas: number;
          id: string;
          local_id: string;
          mapeo: NonNullable<Json>;
          modulo: string;
          resumen: NonNullable<Json>;
          total_filas: number;
        };
        ComputedFields: never;
        Insert: {
          aplicado_en?: string | null;
          archivo_hash: string;
          archivo_nombre: string;
          archivo_path?: string | null;
          creado_por?: string | null;
          created_at?: string;
          estado?: string;
          filas_error?: number;
          filas_validas?: number;
          id?: string;
          local_id: string;
          mapeo?: NonNullable<Json>;
          modulo: string;
          resumen?: NonNullable<Json>;
          total_filas?: number;
        };
        Update: {
          aplicado_en?: string | null;
          archivo_hash?: string;
          archivo_nombre?: string;
          archivo_path?: string | null;
          creado_por?: string | null;
          created_at?: string;
          estado?: string;
          filas_error?: number;
          filas_validas?: number;
          id?: string;
          local_id?: string;
          mapeo?: NonNullable<Json>;
          modulo?: string;
          resumen?: NonNullable<Json>;
          total_filas?: number;
        };
        Relationships: [
          {
            foreignKeyName: "importaciones_creado_por_fkey";
            columns: ["creado_por"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "importaciones_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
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
            foreignKeyName: "movimientos_inventario_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: false;
            referencedRelation: "vw_articulos_comprables";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "movimientos_inventario_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: false;
            referencedRelation: "vw_articulos_vendibles";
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
      nomina_pago_conceptos: {
        Row: {
          concepto: string;
          id: string;
          local_id: string;
          monto: number;
          pago_id: string;
        };
        ComputedFields: never;
        Insert: {
          concepto: string;
          id?: string;
          local_id: string;
          monto: number;
          pago_id: string;
        };
        Update: {
          concepto?: string;
          id?: string;
          local_id?: string;
          monto?: number;
          pago_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "nomina_pago_conceptos_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "nomina_pago_conceptos_pago_id_fkey";
            columns: ["pago_id"];
            isOneToOne: false;
            referencedRelation: "nomina_pagos";
            referencedColumns: ["id"];
          },
        ];
      };
      nomina_pagos: {
        Row: {
          anulado_en: string | null;
          anulado_por: string | null;
          caja_movimiento_id: string | null;
          comprobante_documento_id: string | null;
          created_at: string;
          created_by: string | null;
          estado: string;
          fecha_efectiva: string;
          id: string;
          idempotency_key: string | null;
          local_id: string;
          metodo_pago: Database["public"]["Enums"]["metodo_pago"];
          monto_total: number;
          motivo_anulacion: string | null;
          periodo_fin: string;
          periodo_inicio: string;
          trabajador_id: string;
        };
        ComputedFields: never;
        Insert: {
          anulado_en?: string | null;
          anulado_por?: string | null;
          caja_movimiento_id?: string | null;
          comprobante_documento_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          estado?: string;
          fecha_efectiva?: string;
          id?: string;
          idempotency_key?: string | null;
          local_id: string;
          metodo_pago: Database["public"]["Enums"]["metodo_pago"];
          monto_total: number;
          motivo_anulacion?: string | null;
          periodo_fin: string;
          periodo_inicio: string;
          trabajador_id: string;
        };
        Update: {
          anulado_en?: string | null;
          anulado_por?: string | null;
          caja_movimiento_id?: string | null;
          comprobante_documento_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          estado?: string;
          fecha_efectiva?: string;
          id?: string;
          idempotency_key?: string | null;
          local_id?: string;
          metodo_pago?: Database["public"]["Enums"]["metodo_pago"];
          monto_total?: number;
          motivo_anulacion?: string | null;
          periodo_fin?: string;
          periodo_inicio?: string;
          trabajador_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "nomina_pagos_anulado_por_fkey";
            columns: ["anulado_por"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "nomina_pagos_caja_movimiento_id_fkey";
            columns: ["caja_movimiento_id"];
            isOneToOne: false;
            referencedRelation: "caja_movimientos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "nomina_pagos_comprobante_documento_id_fkey";
            columns: ["comprobante_documento_id"];
            isOneToOne: false;
            referencedRelation: "documentos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "nomina_pagos_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "nomina_pagos_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "nomina_pagos_trabajador_id_fkey";
            columns: ["trabajador_id"];
            isOneToOne: false;
            referencedRelation: "trabajadores";
            referencedColumns: ["id"];
          },
        ];
      };
      notificaciones: {
        Row: {
          archivada: boolean;
          archivada_en: string | null;
          clave: string;
          created_at: string;
          destinatario_id: string;
          entidad_id: string | null;
          entidad_tipo: string | null;
          id: string;
          leida: boolean;
          leida_en: string | null;
          local_id: string;
          mensaje: string;
          severidad: string;
          tipo: string;
          titulo: string;
        };
        ComputedFields: never;
        Insert: {
          archivada?: boolean;
          archivada_en?: string | null;
          clave: string;
          created_at?: string;
          destinatario_id: string;
          entidad_id?: string | null;
          entidad_tipo?: string | null;
          id?: string;
          leida?: boolean;
          leida_en?: string | null;
          local_id: string;
          mensaje: string;
          severidad?: string;
          tipo: string;
          titulo: string;
        };
        Update: {
          archivada?: boolean;
          archivada_en?: string | null;
          clave?: string;
          created_at?: string;
          destinatario_id?: string;
          entidad_id?: string | null;
          entidad_tipo?: string | null;
          id?: string;
          leida?: boolean;
          leida_en?: string | null;
          local_id?: string;
          mensaje?: string;
          severidad?: string;
          tipo?: string;
          titulo?: string;
        };
        Relationships: [
          {
            foreignKeyName: "notificaciones_destinatario_id_fkey";
            columns: ["destinatario_id"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "notificaciones_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
        ];
      };
      notificaciones_preferencias: {
        Row: {
          activo: boolean;
          created_at: string;
          tipo: string;
          updated_at: string;
          usuario_id: string;
        };
        ComputedFields: never;
        Insert: {
          activo?: boolean;
          created_at?: string;
          tipo: string;
          updated_at?: string;
          usuario_id: string;
        };
        Update: {
          activo?: boolean;
          created_at?: string;
          tipo?: string;
          updated_at?: string;
          usuario_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "notificaciones_preferencias_usuario_id_fkey";
            columns: ["usuario_id"];
            isOneToOne: false;
            referencedRelation: "perfiles";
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
      planes_ahorro: {
        Row: {
          aceptado_en: string | null;
          anulado: boolean;
          anulado_en: string | null;
          anulado_por: string | null;
          articulo_objetivo_id: string | null;
          cliente_id: string;
          condiciones_snapshot: NonNullable<Json>;
          created_at: string;
          created_by: string | null;
          cuota: number;
          dias_periodo: number;
          estado: Database["public"]["Enums"]["estado_ahorro"];
          fecha_estimada_meta: string;
          fecha_inicio: string;
          frecuencia: Database["public"]["Enums"]["frecuencia_pago"];
          id: string;
          idempotency_key: string | null;
          interes_acumulado: number;
          local_id: string;
          meta_monto: number;
          motivo_anulacion: string | null;
          numero: string;
          penalidad_retiro_pct: number;
          saldo_actual: number;
          tasa_ea: number;
          total_aplicado: number;
          total_aportado: number;
          total_retirado: number;
          ultimo_interes_en: string | null;
          updated_at: string;
          updated_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          aceptado_en?: string | null;
          anulado?: boolean;
          anulado_en?: string | null;
          anulado_por?: string | null;
          articulo_objetivo_id?: string | null;
          cliente_id: string;
          condiciones_snapshot: NonNullable<Json>;
          created_at?: string;
          created_by?: string | null;
          cuota: number;
          dias_periodo?: number;
          estado?: Database["public"]["Enums"]["estado_ahorro"];
          fecha_estimada_meta: string;
          fecha_inicio?: string;
          frecuencia?: Database["public"]["Enums"]["frecuencia_pago"];
          id?: string;
          idempotency_key?: string | null;
          interes_acumulado?: number;
          local_id: string;
          meta_monto: number;
          motivo_anulacion?: string | null;
          numero: string;
          penalidad_retiro_pct?: number;
          saldo_actual?: number;
          tasa_ea?: number;
          total_aplicado?: number;
          total_aportado?: number;
          total_retirado?: number;
          ultimo_interes_en?: string | null;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: {
          aceptado_en?: string | null;
          anulado?: boolean;
          anulado_en?: string | null;
          anulado_por?: string | null;
          articulo_objetivo_id?: string | null;
          cliente_id?: string;
          condiciones_snapshot?: NonNullable<Json>;
          created_at?: string;
          created_by?: string | null;
          cuota?: number;
          dias_periodo?: number;
          estado?: Database["public"]["Enums"]["estado_ahorro"];
          fecha_estimada_meta?: string;
          fecha_inicio?: string;
          frecuencia?: Database["public"]["Enums"]["frecuencia_pago"];
          id?: string;
          idempotency_key?: string | null;
          interes_acumulado?: number;
          local_id?: string;
          meta_monto?: number;
          motivo_anulacion?: string | null;
          numero?: string;
          penalidad_retiro_pct?: number;
          saldo_actual?: number;
          tasa_ea?: number;
          total_aplicado?: number;
          total_aportado?: number;
          total_retirado?: number;
          ultimo_interes_en?: string | null;
          updated_at?: string;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "planes_ahorro_anulado_por_fkey";
            columns: ["anulado_por"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "planes_ahorro_articulo_objetivo_id_fkey";
            columns: ["articulo_objetivo_id"];
            isOneToOne: false;
            referencedRelation: "articulos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "planes_ahorro_articulo_objetivo_id_fkey";
            columns: ["articulo_objetivo_id"];
            isOneToOne: false;
            referencedRelation: "vw_articulos_colaborador";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "planes_ahorro_articulo_objetivo_id_fkey";
            columns: ["articulo_objetivo_id"];
            isOneToOne: false;
            referencedRelation: "vw_articulos_comprables";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "planes_ahorro_articulo_objetivo_id_fkey";
            columns: ["articulo_objetivo_id"];
            isOneToOne: false;
            referencedRelation: "vw_articulos_vendibles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "planes_ahorro_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "planes_ahorro_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "vw_clientes_colaborador";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "planes_ahorro_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "planes_ahorro_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "planes_ahorro_updated_by_fkey";
            columns: ["updated_by"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
        ];
      };
      planes_empeno: {
        Row: {
          activo: boolean;
          base_calculo: string;
          cargo_admin: number;
          created_at: string;
          created_by: string | null;
          dias_gracia: number;
          id: string;
          local_id: string;
          nombre: string;
          plazo_default_dias: number;
          porcentaje_max_avaluo: number;
          redondeo: number;
          reemplaza_id: string | null;
          tasa_interes_mensual: number;
          tasa_mora_mensual: number;
          updated_at: string;
          version: number;
        };
        ComputedFields: never;
        Insert: {
          activo?: boolean;
          base_calculo?: string;
          cargo_admin?: number;
          created_at?: string;
          created_by?: string | null;
          dias_gracia?: number;
          id?: string;
          local_id: string;
          nombre: string;
          plazo_default_dias: number;
          porcentaje_max_avaluo?: number;
          redondeo?: number;
          reemplaza_id?: string | null;
          tasa_interes_mensual: number;
          tasa_mora_mensual?: number;
          updated_at?: string;
          version?: number;
        };
        Update: {
          activo?: boolean;
          base_calculo?: string;
          cargo_admin?: number;
          created_at?: string;
          created_by?: string | null;
          dias_gracia?: number;
          id?: string;
          local_id?: string;
          nombre?: string;
          plazo_default_dias?: number;
          porcentaje_max_avaluo?: number;
          redondeo?: number;
          reemplaza_id?: string | null;
          tasa_interes_mensual?: number;
          tasa_mora_mensual?: number;
          updated_at?: string;
          version?: number;
        };
        Relationships: [
          {
            foreignKeyName: "planes_empeno_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "planes_empeno_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "planes_empeno_reemplaza_id_fkey";
            columns: ["reemplaza_id"];
            isOneToOne: false;
            referencedRelation: "planes_empeno";
            referencedColumns: ["id"];
          },
        ];
      };
      planes_financiamiento: {
        Row: {
          activo: boolean;
          created_at: string;
          created_by: string | null;
          cuota_inicial_minima_pct: number;
          cuota_inicial_minima_valor: number;
          dias_gracia: number;
          dias_periodo: number;
          frecuencia: Database["public"]["Enums"]["frecuencia_pago"];
          id: string;
          local_id: string;
          metodo_amortizacion: Database["public"]["Enums"]["metodo_amortizacion"];
          mora_mensual: number;
          nombre: string;
          penalidad_pct: number;
          plazo_max: number;
          plazo_min: number;
          redondeo: number;
          reemplaza_id: string | null;
          tasa_ea: number;
          updated_at: string;
          version: number;
        };
        ComputedFields: never;
        Insert: {
          activo?: boolean;
          created_at?: string;
          created_by?: string | null;
          cuota_inicial_minima_pct?: number;
          cuota_inicial_minima_valor?: number;
          dias_gracia?: number;
          dias_periodo?: number;
          frecuencia?: Database["public"]["Enums"]["frecuencia_pago"];
          id?: string;
          local_id: string;
          metodo_amortizacion?: Database["public"]["Enums"]["metodo_amortizacion"];
          mora_mensual?: number;
          nombre: string;
          penalidad_pct?: number;
          plazo_max?: number;
          plazo_min?: number;
          redondeo?: number;
          reemplaza_id?: string | null;
          tasa_ea: number;
          updated_at?: string;
          version?: number;
        };
        Update: {
          activo?: boolean;
          created_at?: string;
          created_by?: string | null;
          cuota_inicial_minima_pct?: number;
          cuota_inicial_minima_valor?: number;
          dias_gracia?: number;
          dias_periodo?: number;
          frecuencia?: Database["public"]["Enums"]["frecuencia_pago"];
          id?: string;
          local_id?: string;
          metodo_amortizacion?: Database["public"]["Enums"]["metodo_amortizacion"];
          mora_mensual?: number;
          nombre?: string;
          penalidad_pct?: number;
          plazo_max?: number;
          plazo_min?: number;
          redondeo?: number;
          reemplaza_id?: string | null;
          tasa_ea?: number;
          updated_at?: string;
          version?: number;
        };
        Relationships: [
          {
            foreignKeyName: "planes_financiamiento_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "planes_financiamiento_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "planes_financiamiento_reemplaza_id_fkey";
            columns: ["reemplaza_id"];
            isOneToOne: false;
            referencedRelation: "planes_financiamiento";
            referencedColumns: ["id"];
          },
        ];
      };
      plantillas_contrato: {
        Row: {
          contenido: string;
          created_at: string;
          created_by: string | null;
          estado: string;
          id: string;
          local_id: string | null;
          nombre: string;
          reemplaza_id: string | null;
          revisada_en: string | null;
          revisada_legal: boolean;
          revisada_por: string | null;
          revisor_nombre: string | null;
          tipo: string;
          updated_at: string;
          variables: NonNullable<Json>;
          version: number;
        };
        ComputedFields: never;
        Insert: {
          contenido: string;
          created_at?: string;
          created_by?: string | null;
          estado?: string;
          id?: string;
          local_id?: string | null;
          nombre: string;
          reemplaza_id?: string | null;
          revisada_en?: string | null;
          revisada_legal?: boolean;
          revisada_por?: string | null;
          revisor_nombre?: string | null;
          tipo: string;
          updated_at?: string;
          variables?: NonNullable<Json>;
          version?: number;
        };
        Update: {
          contenido?: string;
          created_at?: string;
          created_by?: string | null;
          estado?: string;
          id?: string;
          local_id?: string | null;
          nombre?: string;
          reemplaza_id?: string | null;
          revisada_en?: string | null;
          revisada_legal?: boolean;
          revisada_por?: string | null;
          revisor_nombre?: string | null;
          tipo?: string;
          updated_at?: string;
          variables?: NonNullable<Json>;
          version?: number;
        };
        Relationships: [
          {
            foreignKeyName: "plantillas_contrato_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "plantillas_contrato_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "plantillas_contrato_reemplaza_id_fkey";
            columns: ["reemplaza_id"];
            isOneToOne: false;
            referencedRelation: "plantillas_contrato";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "plantillas_contrato_revisada_por_fkey";
            columns: ["revisada_por"];
            isOneToOne: false;
            referencedRelation: "perfiles";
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
            foreignKeyName: "precio_historial_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: false;
            referencedRelation: "vw_articulos_comprables";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "precio_historial_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: false;
            referencedRelation: "vw_articulos_vendibles";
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
      recordatorios: {
        Row: {
          created_at: string;
          entidad_id: string;
          entidad_tipo: string;
          estado: string;
          fecha_referencia: string;
          franja_dias: number;
          id: string;
          local_id: string;
          mensaje: string;
          monto: number | null;
          notificacion_id: string | null;
          notificado_en: string | null;
          severidad: string;
          tipo: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          entidad_id: string;
          entidad_tipo: string;
          estado?: string;
          fecha_referencia: string;
          franja_dias: number;
          id?: string;
          local_id: string;
          mensaje: string;
          monto?: number | null;
          notificacion_id?: string | null;
          notificado_en?: string | null;
          severidad?: string;
          tipo: string;
        };
        Update: {
          created_at?: string;
          entidad_id?: string;
          entidad_tipo?: string;
          estado?: string;
          fecha_referencia?: string;
          franja_dias?: number;
          id?: string;
          local_id?: string;
          mensaje?: string;
          monto?: number | null;
          notificacion_id?: string | null;
          notificado_en?: string | null;
          severidad?: string;
          tipo?: string;
        };
        Relationships: [
          {
            foreignKeyName: "recordatorios_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "recordatorios_notificacion_id_fkey";
            columns: ["notificacion_id"];
            isOneToOne: false;
            referencedRelation: "notificaciones";
            referencedColumns: ["id"];
          },
        ];
      };
      reservas: {
        Row: {
          articulo_id: string;
          caja_movimiento_id: string | null;
          cancelada_en: string | null;
          cancelada_por: string | null;
          cliente_id: string;
          comprobante_documento_id: string | null;
          condiciones: string | null;
          created_at: string;
          created_by: string | null;
          estado: Database["public"]["Enums"]["estado_reserva"];
          estado_verificacion: Database["public"]["Enums"]["estado_verificacion_pago"];
          fecha_limite: string;
          fecha_reserva: string;
          id: string;
          idempotency_key: string | null;
          local_id: string;
          metodo_pago: Database["public"]["Enums"]["metodo_pago"];
          monto_abono: number;
          motivo_cancelacion: string | null;
          nota_verificacion: string | null;
          resultado_abono:
            Database["public"]["Enums"]["resultado_abono_reserva"] | null;
          updated_at: string;
          venta_id: string | null;
          verificado_en: string | null;
          verificado_por: string | null;
        };
        ComputedFields: never;
        Insert: {
          articulo_id: string;
          caja_movimiento_id?: string | null;
          cancelada_en?: string | null;
          cancelada_por?: string | null;
          cliente_id: string;
          comprobante_documento_id?: string | null;
          condiciones?: string | null;
          created_at?: string;
          created_by?: string | null;
          estado?: Database["public"]["Enums"]["estado_reserva"];
          estado_verificacion?: Database["public"]["Enums"]["estado_verificacion_pago"];
          fecha_limite: string;
          fecha_reserva?: string;
          id?: string;
          idempotency_key?: string | null;
          local_id: string;
          metodo_pago: Database["public"]["Enums"]["metodo_pago"];
          monto_abono: number;
          motivo_cancelacion?: string | null;
          nota_verificacion?: string | null;
          resultado_abono?:
            Database["public"]["Enums"]["resultado_abono_reserva"] | null;
          updated_at?: string;
          venta_id?: string | null;
          verificado_en?: string | null;
          verificado_por?: string | null;
        };
        Update: {
          articulo_id?: string;
          caja_movimiento_id?: string | null;
          cancelada_en?: string | null;
          cancelada_por?: string | null;
          cliente_id?: string;
          comprobante_documento_id?: string | null;
          condiciones?: string | null;
          created_at?: string;
          created_by?: string | null;
          estado?: Database["public"]["Enums"]["estado_reserva"];
          estado_verificacion?: Database["public"]["Enums"]["estado_verificacion_pago"];
          fecha_limite?: string;
          fecha_reserva?: string;
          id?: string;
          idempotency_key?: string | null;
          local_id?: string;
          metodo_pago?: Database["public"]["Enums"]["metodo_pago"];
          monto_abono?: number;
          motivo_cancelacion?: string | null;
          nota_verificacion?: string | null;
          resultado_abono?:
            Database["public"]["Enums"]["resultado_abono_reserva"] | null;
          updated_at?: string;
          venta_id?: string | null;
          verificado_en?: string | null;
          verificado_por?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "reservas_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: false;
            referencedRelation: "articulos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reservas_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: false;
            referencedRelation: "vw_articulos_colaborador";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reservas_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: false;
            referencedRelation: "vw_articulos_comprables";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reservas_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: false;
            referencedRelation: "vw_articulos_vendibles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reservas_caja_movimiento_id_fkey";
            columns: ["caja_movimiento_id"];
            isOneToOne: false;
            referencedRelation: "caja_movimientos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reservas_cancelada_por_fkey";
            columns: ["cancelada_por"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reservas_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reservas_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "vw_clientes_colaborador";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reservas_comprobante_documento_id_fkey";
            columns: ["comprobante_documento_id"];
            isOneToOne: false;
            referencedRelation: "documentos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reservas_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reservas_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reservas_venta_id_fkey";
            columns: ["venta_id"];
            isOneToOne: false;
            referencedRelation: "ventas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reservas_venta_id_fkey";
            columns: ["venta_id"];
            isOneToOne: false;
            referencedRelation: "vw_ventas_colaborador";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reservas_verificado_por_fkey";
            columns: ["verificado_por"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
        ];
      };
      saldos_favor: {
        Row: {
          aplicado_en: string | null;
          caja_movimiento_id: string | null;
          cliente_id: string;
          comprobante_documento_id: string | null;
          created_at: string;
          created_by: string | null;
          estado: string;
          estado_verificacion: Database["public"]["Enums"]["estado_verificacion_pago"];
          id: string;
          local_id: string;
          metodo_pago: Database["public"]["Enums"]["metodo_pago"];
          monto: number;
          origen_id: string | null;
          origen_tipo: string;
          venta_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          aplicado_en?: string | null;
          caja_movimiento_id?: string | null;
          cliente_id: string;
          comprobante_documento_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          estado?: string;
          estado_verificacion?: Database["public"]["Enums"]["estado_verificacion_pago"];
          id?: string;
          local_id: string;
          metodo_pago: Database["public"]["Enums"]["metodo_pago"];
          monto: number;
          origen_id?: string | null;
          origen_tipo?: string;
          venta_id?: string | null;
        };
        Update: {
          aplicado_en?: string | null;
          caja_movimiento_id?: string | null;
          cliente_id?: string;
          comprobante_documento_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          estado?: string;
          estado_verificacion?: Database["public"]["Enums"]["estado_verificacion_pago"];
          id?: string;
          local_id?: string;
          metodo_pago?: Database["public"]["Enums"]["metodo_pago"];
          monto?: number;
          origen_id?: string | null;
          origen_tipo?: string;
          venta_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "saldos_favor_caja_movimiento_id_fkey";
            columns: ["caja_movimiento_id"];
            isOneToOne: false;
            referencedRelation: "caja_movimientos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "saldos_favor_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "saldos_favor_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "vw_clientes_colaborador";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "saldos_favor_comprobante_documento_id_fkey";
            columns: ["comprobante_documento_id"];
            isOneToOne: false;
            referencedRelation: "documentos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "saldos_favor_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "saldos_favor_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "saldos_favor_venta_id_fkey";
            columns: ["venta_id"];
            isOneToOne: false;
            referencedRelation: "ventas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "saldos_favor_venta_id_fkey";
            columns: ["venta_id"];
            isOneToOne: false;
            referencedRelation: "vw_ventas_colaborador";
            referencedColumns: ["id"];
          },
        ];
      };
      tipos_gasto: {
        Row: {
          activo: boolean;
          categoria: string;
          created_at: string;
          id: string;
          local_id: string | null;
          nombre: string;
        };
        ComputedFields: never;
        Insert: {
          activo?: boolean;
          categoria?: string;
          created_at?: string;
          id?: string;
          local_id?: string | null;
          nombre: string;
        };
        Update: {
          activo?: boolean;
          categoria?: string;
          created_at?: string;
          id?: string;
          local_id?: string | null;
          nombre?: string;
        };
        Relationships: [
          {
            foreignKeyName: "tipos_gasto_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
        ];
      };
      trabajadores: {
        Row: {
          activo: boolean;
          cargo: string | null;
          created_at: string;
          created_by: string | null;
          documento: string | null;
          id: string;
          local_id: string;
          nombre: string;
          salario_base: number;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          activo?: boolean;
          cargo?: string | null;
          created_at?: string;
          created_by?: string | null;
          documento?: string | null;
          id?: string;
          local_id: string;
          nombre: string;
          salario_base?: number;
          updated_at?: string;
        };
        Update: {
          activo?: boolean;
          cargo?: string | null;
          created_at?: string;
          created_by?: string | null;
          documento?: string | null;
          id?: string;
          local_id?: string;
          nombre?: string;
          salario_base?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "trabajadores_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "trabajadores_local_id_fkey";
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
            foreignKeyName: "vehiculos_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: true;
            referencedRelation: "vw_articulos_comprables";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "vehiculos_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: true;
            referencedRelation: "vw_articulos_vendibles";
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
      venta_pagos: {
        Row: {
          anulado: boolean;
          anulado_en: string | null;
          anulado_por: string | null;
          caja_movimiento_id: string | null;
          comprobante_documento_id: string | null;
          created_at: string;
          created_by: string | null;
          estado_verificacion: Database["public"]["Enums"]["estado_verificacion_pago"];
          fecha_efectiva: string;
          id: string;
          local_id: string;
          metodo_pago: Database["public"]["Enums"]["metodo_pago"];
          monto: number;
          motivo_anulacion: string | null;
          nota_verificacion: string | null;
          referencia: string | null;
          venta_id: string;
          verificado_en: string | null;
          verificado_por: string | null;
        };
        ComputedFields: never;
        Insert: {
          anulado?: boolean;
          anulado_en?: string | null;
          anulado_por?: string | null;
          caja_movimiento_id?: string | null;
          comprobante_documento_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          estado_verificacion?: Database["public"]["Enums"]["estado_verificacion_pago"];
          fecha_efectiva?: string;
          id?: string;
          local_id: string;
          metodo_pago: Database["public"]["Enums"]["metodo_pago"];
          monto: number;
          motivo_anulacion?: string | null;
          nota_verificacion?: string | null;
          referencia?: string | null;
          venta_id: string;
          verificado_en?: string | null;
          verificado_por?: string | null;
        };
        Update: {
          anulado?: boolean;
          anulado_en?: string | null;
          anulado_por?: string | null;
          caja_movimiento_id?: string | null;
          comprobante_documento_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          estado_verificacion?: Database["public"]["Enums"]["estado_verificacion_pago"];
          fecha_efectiva?: string;
          id?: string;
          local_id?: string;
          metodo_pago?: Database["public"]["Enums"]["metodo_pago"];
          monto?: number;
          motivo_anulacion?: string | null;
          nota_verificacion?: string | null;
          referencia?: string | null;
          venta_id?: string;
          verificado_en?: string | null;
          verificado_por?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "venta_pagos_anulado_por_fkey";
            columns: ["anulado_por"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "venta_pagos_caja_movimiento_id_fkey";
            columns: ["caja_movimiento_id"];
            isOneToOne: false;
            referencedRelation: "caja_movimientos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "venta_pagos_comprobante_documento_id_fkey";
            columns: ["comprobante_documento_id"];
            isOneToOne: false;
            referencedRelation: "documentos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "venta_pagos_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "venta_pagos_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "venta_pagos_venta_id_fkey";
            columns: ["venta_id"];
            isOneToOne: false;
            referencedRelation: "ventas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "venta_pagos_venta_id_fkey";
            columns: ["venta_id"];
            isOneToOne: false;
            referencedRelation: "vw_ventas_colaborador";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "venta_pagos_verificado_por_fkey";
            columns: ["verificado_por"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
        ];
      };
      ventas: {
        Row: {
          anulado: boolean;
          anulado_en: string | null;
          anulado_por: string | null;
          articulo_id: string;
          autorizado_por: string | null;
          cliente_id: string;
          con_traspaso: boolean;
          costo_total_snapshot: number;
          costo_traspaso: number;
          created_at: string;
          created_by: string | null;
          descuento: number;
          estado: Database["public"]["Enums"]["estado_venta"];
          estado_entrega: Database["public"]["Enums"]["estado_entrega"];
          factura_id: string | null;
          fecha_efectiva: string;
          fecha_entrega: string | null;
          id: string;
          idempotency_key: string | null;
          impuestos: number;
          local_id: string;
          margen_snapshot: number | null;
          metodo_pago_principal:
            Database["public"]["Enums"]["metodo_pago"] | null;
          motivo_anulacion: string | null;
          motivo_autorizacion: string | null;
          nota_traspaso: string | null;
          numero: string;
          observaciones: string | null;
          precio_venta: number;
          total: number;
          updated_at: string;
          updated_by: string | null;
          utilidad_snapshot: number;
        };
        ComputedFields: never;
        Insert: {
          anulado?: boolean;
          anulado_en?: string | null;
          anulado_por?: string | null;
          articulo_id: string;
          autorizado_por?: string | null;
          cliente_id: string;
          con_traspaso?: boolean;
          costo_total_snapshot?: number;
          costo_traspaso?: number;
          created_at?: string;
          created_by?: string | null;
          descuento?: number;
          estado?: Database["public"]["Enums"]["estado_venta"];
          estado_entrega?: Database["public"]["Enums"]["estado_entrega"];
          factura_id?: string | null;
          fecha_efectiva?: string;
          fecha_entrega?: string | null;
          id?: string;
          idempotency_key?: string | null;
          impuestos?: number;
          local_id: string;
          margen_snapshot?: number | null;
          metodo_pago_principal?:
            Database["public"]["Enums"]["metodo_pago"] | null;
          motivo_anulacion?: string | null;
          motivo_autorizacion?: string | null;
          nota_traspaso?: string | null;
          numero: string;
          observaciones?: string | null;
          precio_venta: number;
          total: number;
          updated_at?: string;
          updated_by?: string | null;
          utilidad_snapshot?: number;
        };
        Update: {
          anulado?: boolean;
          anulado_en?: string | null;
          anulado_por?: string | null;
          articulo_id?: string;
          autorizado_por?: string | null;
          cliente_id?: string;
          con_traspaso?: boolean;
          costo_total_snapshot?: number;
          costo_traspaso?: number;
          created_at?: string;
          created_by?: string | null;
          descuento?: number;
          estado?: Database["public"]["Enums"]["estado_venta"];
          estado_entrega?: Database["public"]["Enums"]["estado_entrega"];
          factura_id?: string | null;
          fecha_efectiva?: string;
          fecha_entrega?: string | null;
          id?: string;
          idempotency_key?: string | null;
          impuestos?: number;
          local_id?: string;
          margen_snapshot?: number | null;
          metodo_pago_principal?:
            Database["public"]["Enums"]["metodo_pago"] | null;
          motivo_anulacion?: string | null;
          motivo_autorizacion?: string | null;
          nota_traspaso?: string | null;
          numero?: string;
          observaciones?: string | null;
          precio_venta?: number;
          total?: number;
          updated_at?: string;
          updated_by?: string | null;
          utilidad_snapshot?: number;
        };
        Relationships: [
          {
            foreignKeyName: "fk_ventas_factura";
            columns: ["factura_id"];
            isOneToOne: false;
            referencedRelation: "facturas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ventas_anulado_por_fkey";
            columns: ["anulado_por"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ventas_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: false;
            referencedRelation: "articulos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ventas_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: false;
            referencedRelation: "vw_articulos_colaborador";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ventas_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: false;
            referencedRelation: "vw_articulos_comprables";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ventas_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: false;
            referencedRelation: "vw_articulos_vendibles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ventas_autorizado_por_fkey";
            columns: ["autorizado_por"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ventas_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ventas_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "vw_clientes_colaborador";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ventas_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "perfiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ventas_local_id_fkey";
            columns: ["local_id"];
            isOneToOne: false;
            referencedRelation: "locales";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ventas_updated_by_fkey";
            columns: ["updated_by"];
            isOneToOne: false;
            referencedRelation: "perfiles";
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
      vw_articulos_comprables: {
        Row: {
          categoria_id: string;
          codigo_interno: string;
          descripcion: string;
          estado: Database["public"]["Enums"]["estado_articulo"];
          id: string;
          local_id: string;
          marca: string | null;
          modelo: string | null;
          origen_tipo: string;
          placa: string | null;
          precio_venta: number;
          serial: string | null;
          valor_avaluo: number;
        };
        ComputedFields: never;
        Insert: {
          categoria_id?: string | null;
          codigo_interno?: string | null;
          descripcion?: string | null;
          estado?: Database["public"]["Enums"]["estado_articulo"] | null;
          id?: string | null;
          local_id?: string | null;
          marca?: string | null;
          modelo?: string | null;
          origen_tipo?: string | null;
          placa?: string | null;
          precio_venta?: number | null;
          serial?: string | null;
          valor_avaluo?: number | null;
        };
        Update: {
          categoria_id?: string | null;
          codigo_interno?: string | null;
          descripcion?: string | null;
          estado?: Database["public"]["Enums"]["estado_articulo"] | null;
          id?: string | null;
          local_id?: string | null;
          marca?: string | null;
          modelo?: string | null;
          origen_tipo?: string | null;
          placa?: string | null;
          precio_venta?: number | null;
          serial?: string | null;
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
      vw_articulos_vendibles: {
        Row: {
          categoria_id: string;
          codigo_interno: string;
          descripcion: string;
          id: string;
          local_id: string;
          marca: string | null;
          modelo: string | null;
          placa: string | null;
          precio_venta: number;
          serial: string | null;
          ubicacion: string | null;
        };
        ComputedFields: never;
        Insert: {
          categoria_id?: string | null;
          codigo_interno?: string | null;
          descripcion?: string | null;
          id?: string | null;
          local_id?: string | null;
          marca?: string | null;
          modelo?: string | null;
          placa?: string | null;
          precio_venta?: number | null;
          serial?: string | null;
          ubicacion?: string | null;
        };
        Update: {
          categoria_id?: string | null;
          codigo_interno?: string | null;
          descripcion?: string | null;
          id?: string | null;
          local_id?: string | null;
          marca?: string | null;
          modelo?: string | null;
          placa?: string | null;
          precio_venta?: number | null;
          serial?: string | null;
          ubicacion?: string | null;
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
      vw_pagos_verificacion: {
        Row: {
          comprobante_documento_id: string | null;
          created_at: string | null;
          estado_verificacion:
            Database["public"]["Enums"]["estado_verificacion_pago"] | null;
          id: string | null;
          local_id: string | null;
          metodo_pago: Database["public"]["Enums"]["metodo_pago"] | null;
          monto: number | null;
          nota_verificacion: string | null;
          numero: string | null;
          origen: string | null;
        };
        ComputedFields: never;
        Relationships: [];
      };
      vw_ventas_colaborador: {
        Row: {
          articulo_id: string;
          cliente_id: string;
          con_traspaso: boolean;
          created_at: string;
          descuento: number;
          estado: Database["public"]["Enums"]["estado_venta"];
          estado_entrega: Database["public"]["Enums"]["estado_entrega"];
          factura_id: string | null;
          fecha_efectiva: string;
          fecha_entrega: string | null;
          id: string;
          idempotency_key: string | null;
          impuestos: number;
          local_id: string;
          metodo_pago_principal:
            Database["public"]["Enums"]["metodo_pago"] | null;
          numero: string;
          observaciones: string | null;
          precio_venta: number;
          total: number;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          articulo_id?: string | null;
          cliente_id?: string | null;
          con_traspaso?: boolean | null;
          created_at?: string | null;
          descuento?: number | null;
          estado?: Database["public"]["Enums"]["estado_venta"] | null;
          estado_entrega?: Database["public"]["Enums"]["estado_entrega"] | null;
          factura_id?: string | null;
          fecha_efectiva?: string | null;
          fecha_entrega?: string | null;
          id?: string | null;
          idempotency_key?: string | null;
          impuestos?: number | null;
          local_id?: string | null;
          metodo_pago_principal?:
            Database["public"]["Enums"]["metodo_pago"] | null;
          numero?: string | null;
          observaciones?: string | null;
          precio_venta?: number | null;
          total?: number | null;
          updated_at?: string | null;
        };
        Update: {
          articulo_id?: string | null;
          cliente_id?: string | null;
          con_traspaso?: boolean | null;
          created_at?: string | null;
          descuento?: number | null;
          estado?: Database["public"]["Enums"]["estado_venta"] | null;
          estado_entrega?: Database["public"]["Enums"]["estado_entrega"] | null;
          factura_id?: string | null;
          fecha_efectiva?: string | null;
          fecha_entrega?: string | null;
          id?: string | null;
          idempotency_key?: string | null;
          impuestos?: number | null;
          local_id?: string | null;
          metodo_pago_principal?:
            Database["public"]["Enums"]["metodo_pago"] | null;
          numero?: string | null;
          observaciones?: string | null;
          precio_venta?: number | null;
          total?: number | null;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "fk_ventas_factura";
            columns: ["factura_id"];
            isOneToOne: false;
            referencedRelation: "facturas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ventas_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: false;
            referencedRelation: "articulos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ventas_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: false;
            referencedRelation: "vw_articulos_colaborador";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ventas_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: false;
            referencedRelation: "vw_articulos_comprables";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ventas_articulo_id_fkey";
            columns: ["articulo_id"];
            isOneToOne: false;
            referencedRelation: "vw_articulos_vendibles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ventas_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "clientes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ventas_cliente_id_fkey";
            columns: ["cliente_id"];
            isOneToOne: false;
            referencedRelation: "vw_clientes_colaborador";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "ventas_local_id_fkey";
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
      fn_abrir_caja: {
        Args: {
          p_justificacion?: string;
          p_observaciones?: string;
          p_saldo_apertura: number;
        };
        Returns: string;
      };
      fn_abrir_checklist: {
        Args: { p_alcance?: Json; p_nombre: string };
        Returns: string;
      };
      fn_acreditar_interes_ahorro: {
        Args: { p_fecha?: string; p_plan_id: string };
        Returns: number;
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
      fn_actualizar_estados_cuotas: {
        Args: { p_fecha?: string };
        Returns: number;
      };
      fn_actualizar_estados_empenos: {
        Args: Record<PropertyKey, never>;
        Returns: number;
      };
      fn_actualizar_intereses_ahorro: {
        Args: { p_fecha?: string };
        Returns: number;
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
      fn_actualizar_plan_ahorro: {
        Args: {
          p_cuota?: number;
          p_frecuencia?: Database["public"]["Enums"]["frecuencia_pago"];
          p_meta_monto?: number;
          p_penalidad_retiro_pct?: number;
          p_plan_id: string;
          p_tasa_ea?: number;
        };
        Returns: undefined;
      };
      fn_actualizar_plan_empeno: {
        Args: {
          p_cargo_admin?: number;
          p_dias_gracia?: number;
          p_nombre?: string;
          p_plan_id: string;
          p_plazo_default_dias?: number;
          p_porcentaje_max_avaluo?: number;
          p_redondeo?: number;
          p_tasa_interes_mensual?: number;
          p_tasa_mora_mensual?: number;
        };
        Returns: string;
      };
      fn_actualizar_plan_financiamiento: {
        Args: {
          p_cuota_inicial_minima_pct?: number;
          p_cuota_inicial_minima_valor?: number;
          p_dias_gracia?: number;
          p_frecuencia?: Database["public"]["Enums"]["frecuencia_pago"];
          p_mora_mensual?: number;
          p_nombre?: string;
          p_penalidad_pct?: number;
          p_plan_id: string;
          p_plazo_max?: number;
          p_plazo_min?: number;
          p_redondeo?: number;
          p_tasa_ea?: number;
        };
        Returns: string;
      };
      fn_actualizar_plantilla_contrato: {
        Args: {
          p_contenido: string;
          p_nombre: string;
          p_plantilla_id: string;
          p_revisada_legal?: boolean;
          p_revisor_nombre?: string;
        };
        Returns: string;
      };
      fn_actualizar_precio: {
        Args: { p_articulo_id: string; p_motivo?: string; p_precio: number };
        Returns: undefined;
      };
      fn_actualizar_trabajador: {
        Args: {
          p_activo?: boolean;
          p_cargo?: string;
          p_documento?: string;
          p_nombre?: string;
          p_salario_base?: number;
          p_trabajador_id: string;
        };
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
      fn_adjudicar_empeno: {
        Args: {
          p_acta_documento_id?: string;
          p_empeno_id: string;
          p_observaciones?: string;
          p_precio_venta?: number;
          p_valor_adjudicacion: number;
        };
        Returns: string;
      };
      fn_adjuntar_comprobante_compra: {
        Args: { p_compra_id: string; p_documento_id: string };
        Returns: undefined;
      };
      fn_adjuntar_comprobante_reserva: {
        Args: { p_documento_id: string; p_reserva_id: string };
        Returns: undefined;
      };
      fn_adjuntar_comprobante_venta: {
        Args: { p_documento_id: string; p_pago_id: string };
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
      fn_agregar_inversion: {
        Args: {
          p_compra_id: string;
          p_descripcion: string;
          p_fecha_efectiva?: string;
          p_metodo_pago?: Database["public"]["Enums"]["metodo_pago"];
          p_monto: number;
          p_soporte_documento_id?: string;
          p_tipo: string;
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
      fn_anular_ahorro: {
        Args: { p_motivo: string; p_plan_id: string };
        Returns: undefined;
      };
      fn_anular_compra: {
        Args: { p_compra_id: string; p_motivo: string };
        Returns: undefined;
      };
      fn_anular_contrato: {
        Args: { p_contrato_id: string; p_motivo: string };
        Returns: undefined;
      };
      fn_anular_empeno: {
        Args: { p_empeno_id: string; p_motivo: string };
        Returns: undefined;
      };
      fn_anular_financiamiento: {
        Args: { p_fin_id: string; p_motivo: string };
        Returns: undefined;
      };
      fn_anular_gasto: {
        Args: { p_gasto_id: string; p_motivo: string };
        Returns: undefined;
      };
      fn_anular_pago_empeno: {
        Args: { p_motivo: string; p_pago_id: string };
        Returns: undefined;
      };
      fn_anular_pago_nomina: {
        Args: { p_motivo: string; p_pago_id: string };
        Returns: undefined;
      };
      fn_anular_venta: {
        Args: { p_motivo: string; p_venta_id: string };
        Returns: undefined;
      };
      fn_aplicar_ahorro: {
        Args: {
          p_articulo_id: string;
          p_fecha?: string;
          p_idempotency_key?: string;
          p_metodo_pago_inicial?: Database["public"]["Enums"]["metodo_pago"];
          p_modalidad: string;
          p_numero_cuotas?: number;
          p_plan_financiamiento_id?: string;
          p_plan_id: string;
        };
        Returns: Json;
      };
      fn_aplicar_importacion: {
        Args: { p_importacion_id: string };
        Returns: Json;
      };
      fn_archivar_notificacion: {
        Args: { p_archivada: boolean; p_notificacion_id: string };
        Returns: Json;
      };
      fn_archivar_plantilla_contrato: {
        Args: { p_motivo?: string; p_plantilla_id: string };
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
      fn_buscar_cliente_documento: {
        Args: {
          p_documento: string;
          p_tipo_documento: Database["public"]["Enums"]["tipo_documento"];
        };
        Returns: string;
      };
      fn_buscar_global: { Args: { p_q: string }; Returns: Json };
      fn_calcular_liquidacion_financiamiento: {
        Args: {
          p_condonar_penalidad?: boolean;
          p_fecha?: string;
          p_fin_id: string;
        };
        Returns: Json;
      };
      fn_calcular_rentabilidad: {
        Args: {
          p_articulo_id: string;
          p_descuento?: number;
          p_precio_venta: number;
          p_reserva_id?: string;
        };
        Returns: Json;
      };
      fn_calcular_retiro_ahorro: {
        Args: { p_monto: number; p_plan_id: string };
        Returns: Json;
      };
      fn_calcular_tabla_financiamiento: {
        Args: {
          p_dias_periodo: number;
          p_fecha_inicio: string;
          p_metodo?: Database["public"]["Enums"]["metodo_amortizacion"];
          p_monto: number;
          p_numero_cuotas: number;
          p_redondeo?: number;
          p_tasa_ea: number;
        };
        Returns: Json;
      };
      fn_calendario_ahorro: { Args: { p_plan_id: string }; Returns: Json };
      fn_cancelar_ahorro: {
        Args: {
          p_fecha_efectiva?: string;
          p_idempotency_key?: string;
          p_identidad_verificada?: boolean;
          p_metodo_pago: Database["public"]["Enums"]["metodo_pago"];
          p_motivo: string;
          p_plan_id: string;
        };
        Returns: string;
      };
      fn_cancelar_reserva: {
        Args: { p_motivo: string; p_reserva_id: string };
        Returns: undefined;
      };
      fn_capacidad_compra: { Args: { p_plan_id: string }; Returns: Json };
      fn_cerrar_caja: {
        Args: {
          p_observaciones?: string;
          p_saldo_contado: number;
          p_sesion_id: string;
        };
        Returns: number;
      };
      fn_cerrar_checklist: {
        Args: { p_checklist_id: string; p_observaciones?: string };
        Returns: undefined;
      };
      fn_cerrar_reserva: {
        Args: {
          p_estado: Database["public"]["Enums"]["estado_reserva"];
          p_motivo: string;
          p_reserva_id: string;
        };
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
      fn_consolidar_financiamiento: {
        Args: { p_fin_id: string };
        Returns: undefined;
      };
      fn_construir_snapshot_contrato: {
        Args: { p_entidad_id: string; p_entidad_tipo: string; p_tipo: string };
        Returns: Json;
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
      fn_convertir_reserva_venta: {
        Args: {
          p_autorizacion_motivo?: string;
          p_idempotency_key?: string;
          p_observaciones?: string;
          p_pagos: Json;
          p_reserva_id: string;
        };
        Returns: string;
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
      fn_crear_importacion: {
        Args: {
          p_archivo_hash: string;
          p_archivo_nombre: string;
          p_archivo_path: string;
          p_filas: Json;
          p_modulo: string;
        };
        Returns: Json;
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
      fn_crear_notificacion: {
        Args: {
          p_clave: string;
          p_destinatario_id: string;
          p_entidad_id?: string;
          p_entidad_tipo?: string;
          p_local_id: string;
          p_mensaje: string;
          p_severidad: string;
          p_tipo: string;
          p_titulo: string;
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
      fn_crear_plan_ahorro: {
        Args: {
          p_aceptacion?: boolean;
          p_articulo_objetivo_id?: string;
          p_cliente_id: string;
          p_cuota: number;
          p_fecha_inicio?: string;
          p_frecuencia: Database["public"]["Enums"]["frecuencia_pago"];
          p_idempotency_key?: string;
          p_meta_monto: number;
          p_penalidad_retiro_pct?: number;
          p_tasa_ea?: number;
        };
        Returns: string;
      };
      fn_crear_plan_empeno: {
        Args: {
          p_cargo_admin?: number;
          p_dias_gracia?: number;
          p_nombre: string;
          p_plazo_default_dias: number;
          p_porcentaje_max_avaluo?: number;
          p_redondeo?: number;
          p_tasa_interes_mensual: number;
          p_tasa_mora_mensual?: number;
        };
        Returns: string;
      };
      fn_crear_plan_financiamiento: {
        Args: {
          p_cuota_inicial_minima_pct?: number;
          p_cuota_inicial_minima_valor?: number;
          p_dias_gracia?: number;
          p_frecuencia: Database["public"]["Enums"]["frecuencia_pago"];
          p_mora_mensual?: number;
          p_nombre: string;
          p_penalidad_pct?: number;
          p_plazo_max: number;
          p_plazo_min: number;
          p_redondeo?: number;
          p_tasa_ea: number;
        };
        Returns: string;
      };
      fn_crear_plantilla_contrato: {
        Args: {
          p_contenido: string;
          p_nombre: string;
          p_revisada_legal?: boolean;
          p_revisor_nombre?: string;
          p_tipo: string;
        };
        Returns: string;
      };
      fn_crear_reserva: {
        Args: {
          p_articulo_id: string;
          p_cliente_id: string;
          p_condiciones?: string;
          p_fecha_limite: string;
          p_idempotency_key?: string;
          p_metodo_pago: Database["public"]["Enums"]["metodo_pago"];
          p_monto_abono: number;
        };
        Returns: string;
      };
      fn_crear_trabajador: {
        Args: {
          p_cargo?: string;
          p_documento?: string;
          p_nombre: string;
          p_salario_base?: number;
        };
        Returns: string;
      };
      fn_desactivar_plan_empeno: {
        Args: { p_plan_id: string };
        Returns: undefined;
      };
      fn_detectar_inconsistencias: {
        Args: Record<PropertyKey, never>;
        Returns: Json;
      };
      fn_editar_fecha_negocio: {
        Args: {
          p_confirmar: boolean;
          p_entidad_id: string;
          p_entidad_tipo: string;
          p_fecha_actual: string;
          p_idempotency_key?: string;
          p_motivo: string;
          p_nueva_fecha: string;
        };
        Returns: Json;
      };
      fn_estado_cuota_financiamiento: {
        Args: {
          p_capital: number;
          p_capital_pagado: number;
          p_dias_gracia: number;
          p_fecha: string;
          p_interes: number;
          p_interes_pagado: number;
          p_mora_calculada: number;
          p_mora_pagada: number;
          p_vencimiento: string;
        };
        Returns: Database["public"]["Enums"]["estado_cuota"];
      };
      fn_exportar_modulo: {
        Args: { p_desde?: string; p_hasta?: string; p_modulo: string };
        Returns: Json;
      };
      fn_exportar_tabla: {
        Args: { p_local_id?: string; p_tabla: string };
        Returns: Json;
      };
      fn_extender_reserva: {
        Args: { p_motivo: string; p_nueva_fecha: string; p_reserva_id: string };
        Returns: undefined;
      };
      fn_extraer_variables_contrato: {
        Args: { p_contenido: string };
        Returns: string[];
      };
      fn_finalizar_contrato: {
        Args: { p_contrato_id: string; p_documento_id: string; p_hash: string };
        Returns: undefined;
      };
      fn_generar_recordatorios: {
        Args: Record<PropertyKey, never>;
        Returns: Json;
      };
      fn_guardar_branding_local: {
        Args: {
          p_encabezado_texto?: string;
          p_logo_path: string;
          p_marca_agua_path: string;
          p_pie_texto?: string;
          p_sello_path: string;
        };
        Returns: undefined;
      };
      fn_guardar_preferencia: {
        Args: { p_activo: boolean; p_tipo: string };
        Returns: Json;
      };
      fn_liquidar_empeno: {
        Args: { p_empeno_id: string; p_fecha_corte?: string };
        Returns: Json;
      };
      fn_liquidar_empeno_base: {
        Args: { p_empeno_id: string; p_fecha_corte: string };
        Returns: Json;
      };
      fn_marcar_mfa: {
        Args: { p_habilitado: boolean; p_perfil_id: string };
        Returns: undefined;
      };
      fn_marcar_notificacion: {
        Args: { p_leida: boolean; p_notificacion_id: string };
        Returns: Json;
      };
      fn_marcar_password_cambiada: {
        Args: Record<PropertyKey, never>;
        Returns: undefined;
      };
      fn_marcar_password_temporal: {
        Args: { p_perfil_id: string };
        Returns: undefined;
      };
      fn_marcar_todas_leidas: {
        Args: Record<PropertyKey, never>;
        Returns: Json;
      };
      fn_notificar_proceso: {
        Args: {
          p_clave: string;
          p_entidad_id?: string;
          p_entidad_tipo?: string;
          p_mensaje: string;
          p_tipo: string;
          p_titulo: string;
        };
        Returns: string;
      };
      fn_pagar_liquidacion_financiamiento: {
        Args: {
          p_condonar_penalidad?: boolean;
          p_fecha?: string;
          p_fin_id: string;
          p_idempotency_key?: string;
          p_metodo_pago: Database["public"]["Enums"]["metodo_pago"];
          p_motivo_condonacion?: string;
          p_referencia?: string;
        };
        Returns: string;
      };
      fn_pagar_recuperacion: {
        Args: {
          p_empeno_id: string;
          p_evidencia_documento_id?: string;
          p_fecha_efectiva?: string;
          p_idempotency_key?: string;
          p_metodo_pago: Database["public"]["Enums"]["metodo_pago"];
          p_observaciones?: string;
          p_receptor_documento?: string;
          p_receptor_nombre?: string;
          p_receptor_telefono?: string;
          p_referencia?: string;
        };
        Returns: string;
      };
      fn_pasar_a_recuperacion: {
        Args: {
          p_empeno_id: string;
          p_fecha_limite: string;
          p_monto_extra: number;
          p_motivo: string;
        };
        Returns: undefined;
      };
      fn_preparar_contrato: {
        Args: {
          p_aceptacion?: boolean;
          p_entidad_id: string;
          p_entidad_tipo: string;
          p_evidencia_documento_id?: string;
          p_idempotency_key?: string;
          p_tipo: string;
        };
        Returns: Json;
      };
      fn_preparar_factura: { Args: { p_factura_id: string }; Returns: Json };
      fn_preparar_recibo: {
        Args: { p_origen_id: string; p_origen_tipo: string };
        Returns: Json;
      };
      fn_preview_edicion_fecha: {
        Args: {
          p_entidad_id: string;
          p_entidad_tipo: string;
          p_nueva_fecha: string;
        };
        Returns: Json;
      };
      fn_publicar_plantilla_contrato: {
        Args: { p_plantilla_id: string; p_revisor_nombre: string };
        Returns: undefined;
      };
      fn_recalcular_costo_articulo: {
        Args: { p_articulo_id: string };
        Returns: number;
      };
      fn_recalcular_mora_financiamiento: {
        Args: { p_fecha?: string; p_fin_id: string };
        Returns: undefined;
      };
      fn_registrar_acceso: {
        Args: { p_accion: Database["public"]["Enums"]["accion_auditoria"] };
        Returns: undefined;
      };
      fn_registrar_aporte_ahorro: {
        Args: {
          p_fecha_efectiva?: string;
          p_idempotency_key?: string;
          p_metodo_pago: Database["public"]["Enums"]["metodo_pago"];
          p_monto: number;
          p_observacion?: string;
          p_plan_id: string;
          p_referencia?: string;
        };
        Returns: string;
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
      fn_registrar_compra: {
        Args: {
          p_articulo: Json;
          p_cliente_id: string;
          p_con_traspaso?: boolean;
          p_costo_traspaso?: number;
          p_fecha_efectiva?: string;
          p_idempotency_key?: string;
          p_metodo_pago: Database["public"]["Enums"]["metodo_pago"];
          p_nota_traspaso?: string;
          p_observaciones?: string;
          p_precio_compra: number;
          p_referencia?: string;
          p_soporte_documento_id?: string;
        };
        Returns: string;
      };
      fn_registrar_compra_existente: {
        Args: {
          p_articulo_id: string;
          p_cliente_id: string;
          p_con_traspaso?: boolean;
          p_costo_traspaso?: number;
          p_fecha_efectiva?: string;
          p_idempotency_key?: string;
          p_metodo_pago: Database["public"]["Enums"]["metodo_pago"];
          p_nota_traspaso?: string;
          p_observaciones?: string;
          p_precio_compra: number;
          p_referencia?: string;
          p_soporte_documento_id?: string;
        };
        Returns: string;
      };
      fn_registrar_descarga: {
        Args: { p_documento_id: string };
        Returns: undefined;
      };
      fn_registrar_descarga_contrato: {
        Args: { p_documento_id: string };
        Returns: undefined;
      };
      fn_registrar_descarga_factura: {
        Args: { p_documento_id: string };
        Returns: undefined;
      };
      fn_registrar_devolucion_venta: {
        Args: {
          p_estado_articulo?: Database["public"]["Enums"]["estado_articulo"];
          p_idempotency_key?: string;
          p_inspeccion?: string;
          p_motivo: string;
          p_observaciones?: string;
          p_receptor_documento?: string;
          p_receptor_nombre: string;
          p_receptor_telefono?: string;
          p_venta_id: string;
        };
        Returns: string;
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
      fn_registrar_documento_contrato: {
        Args: {
          p_contrato_id: string;
          p_entidad_tipo: string;
          p_hash_sha256: string;
          p_mime: string;
          p_nombre: string;
          p_storage_path: string;
          p_tamano: number;
        };
        Returns: string;
      };
      fn_registrar_documento_factura: {
        Args: {
          p_factura_id: string;
          p_hash_sha256: string;
          p_mime: string;
          p_nombre: string;
          p_storage_path: string;
          p_tamano: number;
        };
        Returns: string;
      };
      fn_registrar_empeno: {
        Args: {
          p_aceptacion?: boolean;
          p_articulo: Json;
          p_cliente_id: string;
          p_fecha_inicio?: string;
          p_idempotency_key?: string;
          p_metodo_pago: Database["public"]["Enums"]["metodo_pago"];
          p_monto_prestado: number;
          p_observaciones?: string;
          p_plan_id: string;
          p_plazo_dias?: number;
          p_valor_avaluo: number;
        };
        Returns: string;
      };
      fn_registrar_entrega: {
        Args: {
          p_evidencia_documento_id?: string;
          p_observaciones?: string;
          p_receptor_documento?: string;
          p_receptor_nombre: string;
          p_receptor_telefono?: string;
          p_venta_id: string;
        };
        Returns: string;
      };
      fn_registrar_exportacion: {
        Args: {
          p_error?: string;
          p_estado?: string;
          p_filtros: Json;
          p_formato: string;
          p_hash_sha256: string;
          p_idempotency_key?: string;
          p_modulo: string;
          p_nombre: string;
          p_storage_path: string;
          p_tamano: number;
        };
        Returns: Json;
      };
      fn_registrar_exportacion_total: {
        Args: {
          p_alcance: string;
          p_hash_sha256: string;
          p_local_id?: string;
          p_nombre: string;
          p_resumen: Json;
          p_storage_path: string;
          p_tamano: number;
        };
        Returns: Json;
      };
      fn_registrar_financiamiento: {
        Args: {
          p_aceptacion?: boolean;
          p_articulo_id: string;
          p_cliente_id: string;
          p_cuota_inicial: number;
          p_descuento?: number;
          p_fecha_inicio?: string;
          p_idempotency_key?: string;
          p_impuestos?: number;
          p_metodo_pago_inicial: Database["public"]["Enums"]["metodo_pago"];
          p_numero_cuotas: number;
          p_observaciones?: string;
          p_plan_id: string;
          p_precio_venta: number;
          p_saldo_favor_id?: string;
        };
        Returns: string;
      };
      fn_registrar_gasto: {
        Args: {
          p_descripcion: string;
          p_fecha?: string;
          p_idempotency_key?: string;
          p_metodo: Database["public"]["Enums"]["metodo_pago"];
          p_monto: number;
          p_soporte_documento_id?: string;
          p_tipo_gasto_id: string;
        };
        Returns: string;
      };
      fn_registrar_impresion_contrato: {
        Args: {
          p_contrato_id: string;
          p_copia?: boolean;
          p_ip?: string;
          p_user_agent?: string;
        };
        Returns: undefined;
      };
      fn_registrar_impresion_factura: {
        Args: {
          p_copia?: boolean;
          p_factura_id: string;
          p_ip?: string;
          p_user_agent?: string;
        };
        Returns: undefined;
      };
      fn_registrar_movimiento_caja: {
        Args: {
          p_categoria: Database["public"]["Enums"]["categoria_caja"];
          p_comprobante_documento_id?: string;
          p_descripcion: string;
          p_fecha?: string;
          p_idempotency_key?: string;
          p_metodo: Database["public"]["Enums"]["metodo_pago"];
          p_monto: number;
          p_tipo: Database["public"]["Enums"]["tipo_movimiento_caja"];
        };
        Returns: string;
      };
      fn_registrar_pago_empeno: {
        Args: {
          p_empeno_id: string;
          p_fecha_efectiva?: string;
          p_idempotency_key?: string;
          p_metodo_pago: Database["public"]["Enums"]["metodo_pago"];
          p_monto: number;
          p_notas?: string;
          p_referencia?: string;
        };
        Returns: string;
      };
      fn_registrar_pago_financiamiento: {
        Args: {
          p_fecha?: string;
          p_fin_id: string;
          p_idempotency_key?: string;
          p_metodo_pago: Database["public"]["Enums"]["metodo_pago"];
          p_monto: number;
          p_referencia?: string;
        };
        Returns: string;
      };
      fn_registrar_pago_nomina: {
        Args: {
          p_comprobante_documento_id?: string;
          p_conceptos: Json;
          p_fecha_efectiva?: string;
          p_idempotency_key?: string;
          p_metodo_pago: Database["public"]["Enums"]["metodo_pago"];
          p_periodo_fin: string;
          p_periodo_inicio: string;
          p_trabajador_id: string;
        };
        Returns: string;
      };
      fn_registrar_venta: {
        Args: {
          p_articulo_id: string;
          p_autorizacion_motivo?: string;
          p_cliente_id: string;
          p_con_traspaso?: boolean;
          p_costo_traspaso?: number;
          p_descuento?: number;
          p_idempotency_key?: string;
          p_impuestos?: number;
          p_metodo_pago_principal?: Database["public"]["Enums"]["metodo_pago"];
          p_nota_traspaso?: string;
          p_observaciones?: string;
          p_pagos: Json;
          p_precio_venta: number;
          p_reserva_id?: string;
          p_saldo_favor_id?: string;
        };
        Returns: string;
      };
      fn_renovar_empeno: {
        Args: {
          p_empeno_id: string;
          p_fecha_efectiva?: string;
          p_idempotency_key?: string;
          p_metodo_pago: Database["public"]["Enums"]["metodo_pago"];
          p_nuevo_plazo_dias: number;
          p_referencia?: string;
        };
        Returns: undefined;
      };
      fn_rescatar_empeno: {
        Args: {
          p_empeno_id: string;
          p_evidencia_documento_id?: string;
          p_observaciones?: string;
          p_receptor_documento?: string;
          p_receptor_nombre: string;
          p_receptor_telefono?: string;
        };
        Returns: string;
      };
      fn_resolver_alerta: {
        Args: {
          p_alerta_id: string;
          p_estado: string;
          p_justificacion?: string;
        };
        Returns: Json;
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
      fn_retirar_ahorro: {
        Args: {
          p_fecha_efectiva?: string;
          p_idempotency_key?: string;
          p_identidad_verificada?: boolean;
          p_metodo_pago: Database["public"]["Enums"]["metodo_pago"];
          p_monto: number;
          p_motivo: string;
          p_plan_id: string;
        };
        Returns: string;
      };
      fn_reversar_movimiento_caja: {
        Args: {
          p_motivo: string;
          p_movimiento_id: string;
          p_sesion_id: string;
        };
        Returns: string;
      };
      fn_siguiente_consecutivo: {
        Args: { p_anio?: number; p_local_id?: string; p_tipo: string };
        Returns: string;
      };
      fn_simular_financiamiento: {
        Args: {
          p_cuota_inicial: number;
          p_fecha_inicio?: string;
          p_numero_cuotas: number;
          p_plan_id: string;
          p_precio: number;
        };
        Returns: Json;
      };
      fn_snapshot_cliente: { Args: { p_cliente_id: string }; Returns: Json };
      fn_snapshot_local: { Args: { p_local_id: string }; Returns: Json };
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
      fn_validar_datos_contrato: {
        Args: { p_snapshot: Json; p_tipo: string };
        Returns: string[];
      };
      fn_validar_importacion: {
        Args: { p_importacion_id: string };
        Returns: Json;
      };
      fn_validar_plantilla_contrato: {
        Args: { p_contenido: string; p_tipo: string };
        Returns: Json;
      };
      fn_validar_rentabilidad: {
        Args: {
          p_articulo_id: string;
          p_descuento?: number;
          p_precio_venta: number;
        };
        Returns: Json;
      };
      fn_variables_permitidas_contrato: {
        Args: Record<PropertyKey, never>;
        Returns: string[];
      };
      fn_vencer_reservas: { Args: Record<PropertyKey, never>; Returns: number };
      fn_verificar_pago_compra: {
        Args: {
          p_compra_id: string;
          p_estado: Database["public"]["Enums"]["estado_verificacion_pago"];
          p_nota?: string;
        };
        Returns: undefined;
      };
      fn_verificar_pago_reserva: {
        Args: {
          p_estado: Database["public"]["Enums"]["estado_verificacion_pago"];
          p_nota?: string;
          p_reserva_id: string;
        };
        Returns: undefined;
      };
      fn_verificar_pago_venta: {
        Args: {
          p_estado: Database["public"]["Enums"]["estado_verificacion_pago"];
          p_nota?: string;
          p_pago_id: string;
        };
        Returns: undefined;
      };
      is_admin_local: { Args: Record<PropertyKey, never>; Returns: boolean };
      is_auditor: { Args: Record<PropertyKey, never>; Returns: boolean };
      is_colaborador: { Args: Record<PropertyKey, never>; Returns: boolean };
      is_staff: { Args: Record<PropertyKey, never>; Returns: boolean };
      is_superadmin: { Args: Record<PropertyKey, never>; Returns: boolean };
      rpc_ahorro_detalle: { Args: { p_plan_id: string }; Returns: Json };
      rpc_caja_actual: { Args: Record<PropertyKey, never>; Returns: Json };
      rpc_cartera_financiamiento: {
        Args: { p_desde?: string; p_hasta?: string };
        Returns: Json;
      };
      rpc_contador_notificaciones: {
        Args: Record<PropertyKey, never>;
        Returns: Json;
      };
      rpc_contrato_detalle: { Args: { p_contrato_id: string }; Returns: Json };
      rpc_dashboard_local: { Args: Record<PropertyKey, never>; Returns: Json };
      rpc_dashboard_superadmin: {
        Args: Record<PropertyKey, never>;
        Returns: Json;
      };
      rpc_historial_import_export: {
        Args: Record<PropertyKey, never>;
        Returns: Json;
      };
      rpc_inconsistencias: {
        Args: { p_estado?: string; p_local_id?: string; p_severidad?: string };
        Returns: Json;
      };
      rpc_notificaciones: {
        Args: { p_estado?: string; p_limite?: number; p_tipo?: string };
        Returns: Json;
      };
      rpc_preferencias_notificacion: {
        Args: Record<PropertyKey, never>;
        Returns: Json;
      };
      rpc_reporte_cartera: {
        Args: { p_desde: string; p_hasta: string };
        Returns: Json;
      };
      rpc_reporte_inventario: {
        Args: { p_desde: string; p_hasta: string };
        Returns: Json;
      };
      rpc_reporte_periodo: {
        Args: { p_desde: string; p_hasta: string };
        Returns: Json;
      };
      rpc_timeline: {
        Args: {
          p_desde?: string;
          p_entidad_id: string;
          p_entidad_tipo: string;
          p_hasta?: string;
        };
        Returns: Json;
      };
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
      categoria_caja:
        | "empeno"
        | "venta"
        | "compra"
        | "financiamiento"
        | "ahorro"
        | "gasto"
        | "nomina"
        | "traspaso"
        | "otro";
      condicion_articulo: "nuevo" | "usado" | "reparado" | "para_repuestos";
      estado_ahorro:
        "activo" | "meta_alcanzada" | "aplicado" | "retirado" | "cancelado";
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
      estado_caja: "abierta" | "cerrada";
      estado_checklist: "abierto" | "en_conteo" | "cerrado" | "anulado";
      estado_cliente: "activo" | "inactivo" | "bloqueado";
      estado_compra: "confirmada" | "anulada";
      estado_cuota:
        "pendiente" | "parcial" | "pagada" | "vencida" | "condonada";
      estado_empeno:
        | "activo"
        | "proximo"
        | "vencido"
        | "en_recuperacion"
        | "rescatado"
        | "adjudicado"
        | "anulado";
      estado_entrega: "pendiente" | "entregada" | "incidencia" | "anulada";
      estado_factura: "borrador" | "emitida" | "anulada";
      estado_financiamiento:
        | "activo"
        | "al_dia"
        | "en_mora"
        | "pagado"
        | "refinanciado"
        | "castigado"
        | "anulado";
      estado_gasto: "registrado" | "pagado" | "anulado";
      estado_item_checklist:
        | "pendiente"
        | "ok"
        | "faltante"
        | "sobrante"
        | "ubicacion_distinta"
        | "danado";
      estado_local: "activo" | "suspendido" | "archivado";
      estado_reserva: "activa" | "convertida" | "vencida" | "cancelada";
      estado_venta: "confirmada" | "pagada" | "anulada" | "devuelta";
      estado_verificacion_pago:
        "pendiente" | "verificado" | "rechazado" | "no_requiere";
      frecuencia_pago: "diaria" | "semanal" | "quincenal" | "mensual";
      metodo_amortizacion: "frances" | "flat";
      metodo_pago:
        | "efectivo"
        | "transferencia"
        | "tarjeta"
        | "nequi"
        | "daviplata"
        | "otro";
      propiedad_articulo: "propio" | "garantia";
      resultado_abono_reserva: "retenido" | "devuelto" | "acreditado";
      rol_usuario: "superadmin" | "administrador" | "colaborador" | "auditor";
      tipo_cliente:
        "comprador" | "vendedor" | "empenante" | "ahorrador" | "mixto";
      tipo_control_categoria: "general" | "serializado" | "vehiculo";
      tipo_documento: "CC" | "CE" | "NIT" | "pasaporte" | "TI" | "otro";
      tipo_factura:
        | "venta"
        | "empeno"
        | "compra"
        | "pago"
        | "financiamiento"
        | "ahorro"
        | "nota_credito";
      tipo_movimiento_ahorro:
        "aporte" | "retiro" | "interes" | "aplicacion" | "ajuste";
      tipo_movimiento_caja: "ingreso" | "egreso" | "ajuste";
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
      categoria_caja: [
        "empeno",
        "venta",
        "compra",
        "financiamiento",
        "ahorro",
        "gasto",
        "nomina",
        "traspaso",
        "otro",
      ],
      condicion_articulo: ["nuevo", "usado", "reparado", "para_repuestos"],
      estado_ahorro: [
        "activo",
        "meta_alcanzada",
        "aplicado",
        "retirado",
        "cancelado",
      ],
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
      estado_caja: ["abierta", "cerrada"],
      estado_checklist: ["abierto", "en_conteo", "cerrado", "anulado"],
      estado_cliente: ["activo", "inactivo", "bloqueado"],
      estado_compra: ["confirmada", "anulada"],
      estado_cuota: ["pendiente", "parcial", "pagada", "vencida", "condonada"],
      estado_empeno: [
        "activo",
        "proximo",
        "vencido",
        "en_recuperacion",
        "rescatado",
        "adjudicado",
        "anulado",
      ],
      estado_entrega: ["pendiente", "entregada", "incidencia", "anulada"],
      estado_factura: ["borrador", "emitida", "anulada"],
      estado_financiamiento: [
        "activo",
        "al_dia",
        "en_mora",
        "pagado",
        "refinanciado",
        "castigado",
        "anulado",
      ],
      estado_gasto: ["registrado", "pagado", "anulado"],
      estado_item_checklist: [
        "pendiente",
        "ok",
        "faltante",
        "sobrante",
        "ubicacion_distinta",
        "danado",
      ],
      estado_local: ["activo", "suspendido", "archivado"],
      estado_reserva: ["activa", "convertida", "vencida", "cancelada"],
      estado_venta: ["confirmada", "pagada", "anulada", "devuelta"],
      estado_verificacion_pago: [
        "pendiente",
        "verificado",
        "rechazado",
        "no_requiere",
      ],
      frecuencia_pago: ["diaria", "semanal", "quincenal", "mensual"],
      metodo_amortizacion: ["frances", "flat"],
      metodo_pago: [
        "efectivo",
        "transferencia",
        "tarjeta",
        "nequi",
        "daviplata",
        "otro",
      ],
      propiedad_articulo: ["propio", "garantia"],
      resultado_abono_reserva: ["retenido", "devuelto", "acreditado"],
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
      tipo_factura: [
        "venta",
        "empeno",
        "compra",
        "pago",
        "financiamiento",
        "ahorro",
        "nota_credito",
      ],
      tipo_movimiento_ahorro: [
        "aporte",
        "retiro",
        "interes",
        "aplicacion",
        "ajuste",
      ],
      tipo_movimiento_caja: ["ingreso", "egreso", "ajuste"],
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
