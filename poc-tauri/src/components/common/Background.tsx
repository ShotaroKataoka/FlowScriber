export default function Background() {
  return (
    <div className="fixed inset-0 -z-10 bg-gradient-to-br from-bg-base via-bg-gradient-1 to-bg-gradient-2">
      {/* Animated gradient orbs */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-accent/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-status-info/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>
    </div>
  );
}
