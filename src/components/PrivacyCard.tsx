import { useState } from 'react';
import { Download, Trash2, Loader2, ShieldCheck } from 'lucide-react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { apiFetch } from '@/lib/api';
import { supabase } from '@/supabase/client';

const CONFIRM_WORD = 'ELIMINAR';

/** Derechos del usuario sobre sus datos: portabilidad (descargar) y supresión (eliminar cuenta). */
export default function PrivacyCard() {
  const { session } = useAuth();
  const { toast } = useToast();
  const userId = session?.user?.id;

  const [exporting, setExporting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmText, setConfirmText] = useState('');

  const handleExport = async () => {
    if (!userId) return;
    setExporting(true);
    try {
      const res = await apiFetch(`/users/${userId}/export`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = new Blob([JSON.stringify(await res.json(), null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'geoentry-mis-datos.json';
      a.click();
      URL.revokeObjectURL(url);
      toast({ title: 'Datos descargados', description: 'Guardamos todo lo que GeoEntry tiene sobre ti en un archivo JSON.' });
    } catch {
      toast({ title: 'No se pudo descargar', description: 'Inténtalo de nuevo en unos minutos.', variant: 'destructive' });
    } finally {
      setExporting(false);
    }
  };

  const handleDelete = async () => {
    if (!userId || confirmText !== CONFIRM_WORD) return;
    setDeleting(true);
    try {
      const res = await apiFetch(`/users/${userId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      toast({ title: 'Cuenta eliminada', description: 'Borramos tu cuenta y todos tus datos.' });
      await supabase.auth.signOut();
    } catch {
      toast({ title: 'No se pudo eliminar la cuenta', description: 'Inténtalo de nuevo o contáctanos.', variant: 'destructive' });
      setDeleting(false);
    }
  };

  return (
    <Card className="bg-geo-gray border-geo-gray-light mt-6">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-geo-blue" />
          Privacidad y datos
        </CardTitle>
        <CardDescription className="text-geo-text-muted">
          GeoEntry guarda tu ubicación y tus dispositivos solo para automatizar tu hogar. El historial de
          llegadas y salidas se elimina automáticamente a los 90 días.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col sm:flex-row gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={handleExport}
          disabled={exporting || !userId}
          className="border-geo-gray-light text-white"
        >
          {exporting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
          Descargar mis datos
        </Button>

        <AlertDialog onOpenChange={() => setConfirmText('')}>
          <AlertDialogTrigger asChild>
            <Button type="button" variant="destructive" disabled={!userId}>
              <Trash2 className="mr-2 h-4 w-4" />
              Eliminar mi cuenta
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent className="bg-geo-gray border-geo-gray-light">
            <AlertDialogHeader>
              <AlertDialogTitle className="text-white">¿Eliminar tu cuenta definitivamente?</AlertDialogTitle>
              <AlertDialogDescription className="text-geo-text-muted">
                Se borrarán tu cuenta, ubicaciones, dispositivos, sensores y todo tu historial. Esta acción
                no se puede deshacer. Escribe <strong className="text-white">{CONFIRM_WORD}</strong> para
                confirmar.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <Input
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder={CONFIRM_WORD}
              className="bg-geo-darker border-geo-gray-light text-white"
              autoComplete="off"
            />
            <AlertDialogFooter>
              <AlertDialogCancel disabled={deleting}>Cancelar</AlertDialogCancel>
              {/* Botón normal (no AlertDialogAction) para que NO se cierre antes de terminar */}
              <Button
                type="button"
                variant="destructive"
                onClick={handleDelete}
                disabled={confirmText !== CONFIRM_WORD || deleting}
              >
                {deleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Eliminar para siempre
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardContent>
    </Card>
  );
}
