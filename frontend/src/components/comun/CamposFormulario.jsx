"use client";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

/** Campo de texto (Input o Textarea con `multilinea`) conectado a react-hook-form. */
export function CampoTexto({ control, name, etiqueta, descripcion, multilinea = false, ...props }) {
  const Componente = multilinea ? Textarea : Input;
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{etiqueta}</FormLabel>
          <FormControl>
            <Componente {...props} {...field} value={field.value ?? ""} />
          </FormControl>
          {descripcion && <FormDescription>{descripcion}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

/**
 * Select conectado a react-hook-form. `opciones`: [{ valor, etiqueta }] con valores de texto.
 * Con `cargando` muestra un skeleton en lugar del select.
 */
export function CampoSelect({ control, name, etiqueta, placeholder, opciones, cargando = false, descripcion, disabled }) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{etiqueta}</FormLabel>
          {cargando ? (
            <Skeleton className="h-9 w-full" />
          ) : (
            <Select value={field.value} onValueChange={field.onChange} disabled={disabled}>
              <FormControl>
                <SelectTrigger className="w-full" onBlur={field.onBlur}>
                  <SelectValue placeholder={placeholder} />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {opciones.length === 0 ? (
                  <p className="px-2 py-3 text-center text-sm text-muted-foreground">No hay opciones disponibles.</p>
                ) : (
                  opciones.map((o) => (
                    <SelectItem key={o.valor} value={o.valor}>
                      {o.etiqueta}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          )}
          {descripcion && <FormDescription>{descripcion}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
