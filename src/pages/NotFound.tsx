import { Link } from "react-router-dom";
import { MapPinOff } from "lucide-react";

const NotFound = () => (
  <div className="min-h-screen flex items-center justify-center bg-background text-foreground px-4">
    <div className="text-center max-w-sm">
      <MapPinOff className="mx-auto mb-4 h-12 w-12 text-muted-foreground" aria-hidden="true" />
      <h1 className="text-4xl font-bold mb-2">404</h1>
      <p className="text-muted-foreground mb-6">
        La página que buscas no existe o fue movida.
      </p>
      <Link
        to="/"
        className="inline-block rounded-md bg-primary px-5 py-2 font-medium text-primary-foreground hover:opacity-90"
      >
        Volver al inicio
      </Link>
    </div>
  </div>
);

export default NotFound;
