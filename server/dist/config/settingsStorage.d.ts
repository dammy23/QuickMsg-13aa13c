export interface ISettingsData {
    twilioAccountSid?: string;
    twilioAuthToken?: string;
    twilioPhoneNumber?: string;
    sendGridApiKey?: string;
    sendGridFromEmail?: string;
    createdAt?: string;
    updatedAt?: string;
}
export declare class SettingsStorage {
    /**
     * Ensure the data directory exists
     */
    private static ensureDataDirectory;
    /**
     * Read settings from file
     */
    static read(): Promise<ISettingsData | null>;
    /**
     * Write settings to file
     */
    static write(settings: ISettingsData): Promise<ISettingsData>;
    /**
     * Delete settings file
     */
    static delete(): Promise<boolean>;
    /**
     * Check if settings file exists
     */
    static exists(): Promise<boolean>;
}
//# sourceMappingURL=settingsStorage.d.ts.map