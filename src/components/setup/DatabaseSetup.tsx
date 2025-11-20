
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Database, CheckCircle, AlertCircle } from "lucide-react";
import { setupCompleteDatabase, seedInitialData } from "@/utils/databaseSetup";

export function DatabaseSetup() {
  const [isSetupLoading, setIsSetupLoading] = useState(false);
  const [setupComplete, setSetupComplete] = useState(false);
  const [setupError, setSetupError] = useState<string | null>(null);

  const handleSetupDatabase = async () => {
    setIsSetupLoading(true);
    setSetupError(null);

    try {
      const success = await setupCompleteDatabase();
      if (success) {
        await seedInitialData();
        setSetupComplete(true);
      } else {
        setSetupError("Database setup failed. Please run the SQL manually in Supabase.");
      }
    } catch (error: any) {
      setSetupError(error.message || "An error occurred during setup");
    } finally {
      setIsSetupLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center space-x-2">
          <Database className="h-5 w-5" />
          <CardTitle>Database Setup</CardTitle>
        </div>
        <CardDescription>
          Initialize the database schema and seed initial data
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {setupComplete ? (
          <Alert className="border-green-500 bg-green-50">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">
              Database setup completed successfully! You can now use all features.
            </AlertDescription>
          </Alert>
        ) : setupError ? (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {setupError}
            </AlertDescription>
          </Alert>
        ) : (
          <Alert>
            <Database className="h-4 w-4" />
            <AlertDescription>
              Click the button below to set up the database schema. This will create the necessary tables for user management, authentication, and subscriptions.
            </AlertDescription>
          </Alert>
        )}

        <Button 
          onClick={handleSetupDatabase}
          disabled={isSetupLoading || setupComplete}
          className="w-full"
        >
          {isSetupLoading ? "Setting up..." : setupComplete ? "Setup Complete" : "Setup Database"}
        </Button>

        {setupError && (
          <div className="text-sm text-muted-foreground">
            <p className="font-medium mb-2">Manual setup required:</p>
            <p>Copy the SQL from <code>src/services/databaseSchema.sql</code> and run it in your Supabase SQL editor.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
