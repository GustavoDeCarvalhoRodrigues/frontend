export default function SobreContato() {
    return (
        <div style={{ maxWidth: 900, margin: '0 auto', padding: 32, background: '#fff', borderRadius: 16, boxShadow: '0 4px 24px #0001', marginTop: 32 }}>
            <SobreSection />
            <div style={{ marginTop: 48 }}>
                <ContatoForm showTitle={true} />
            </div>
        </div>
    );
}
